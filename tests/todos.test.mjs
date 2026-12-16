import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createJiti } from 'jiti';
import { renderToStaticMarkup } from 'react-dom/server';
import { insertTodo, listTodos, todoSchema, updateTodo } from '../src/lib/trip-todos.ts';
import pg from 'pg';

const local = path => fileURLToPath(new URL(path, import.meta.url));
const socket = process.env.TODOS_TEST_SOCKET;
assert.ok(socket?.startsWith('/'), 'Run bash tests/todos.sh for an isolated database.');
const db = new pg.Pool({ host: socket, database: 'postgres', user: 'todos_test' });
const paths = [];
const jiti = createJiti(import.meta.url, {
  jsx: { runtime: 'automatic' }, fsCache: false,
  alias: { '@/lib/trip-todos': local('../src/lib/trip-todos.ts') },
  virtualModules: {
    '@/lib/pool': { __esModule: true, default: db },
    '@/lib/trip-access': { async requireTripAccess(tripId) {
      if (tripId !== 1) throw new Error('Trip membership required.');
      return { userId: 11, slug: 'lake', isPlanner: false };
    } },
    'next/cache': { revalidatePath: path => paths.push(path) },
  },
});
const { TripTodos } = jiti('../src/app/trips/[slug]/todos.tsx');
const { addTripTodo, saveTripTodo } = jiti('../src/app/trips/[slug]/todo-actions.ts');

const form = fields => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const lane = (html, status) => html.split(`<section aria-labelledby="todos-lake-${status}"`)[1].split('</section>')[0];
const members = [
  { tripId: 1, userId: 11, userName: 'Avery' }, { tripId: 1, userId: 12, userEmail: 'rae@example.test' },
  { tripId: 2, userId: 13, userName: 'Other trip only' },
];
const render = async () => renderToStaticMarkup(await TripTodos({ tripId: 1, slug: 'lake', members }));

test('trip tasks persist through component actions and stay within their trip', async t => {
  t.after(() => db.end());
  await db.query(`CREATE TABLE "Trip" (id int PRIMARY KEY);
    CREATE TABLE "TripMember" ("tripId" int REFERENCES "Trip" ON DELETE CASCADE, "userId" int, PRIMARY KEY ("tripId", "userId"));
    INSERT INTO "Trip" VALUES (1),(2);
    INSERT INTO "TripMember" VALUES (1,11),(1,12),(2,11),(2,13)`);
  for (const sql of [...todoSchema, ...todoSchema]) await db.query(sql);

  await t.test('empty form offers only current trip members', async () => {
    const html = await render();
    for (const status of ['todo', 'doing', 'done']) assert.match(lane(html, status), /No tasks yet/);
    assert.match(html, /Task title/);
    assert.match(html, /Unassigned/);
    assert.match(html, /rae@example.test/);
    assert.doesNotMatch(html, /Other trip only/);
  });

  await addTripTodo(1, form({ title: '  Reserve permit  ', assigneeId: '12' }));
  const [task] = await listTodos(db, 1, 11);
  await t.test('assign, reassign, unassign and advance status', async () => {
    assert.deepEqual(task, { id: task.id, title: 'Reserve permit', status: 'todo', assigneeId: 12 });
    let html = await render();
    assert.match(lane(html, 'todo'), /<h4[^>]*>Reserve permit<\/h4>/);
    assert.match(lane(html, 'todo'), /rae@example.test/);
    assert.match(html, /aria-haspopup="dialog"/);
    await saveTripTodo(1, task.id, form({ status: 'doing' }));
    html = await render();
    assert.match(lane(html, 'doing'), /Reserve permit/);
    assert.doesNotMatch(lane(html, 'todo'), /Reserve permit/);
    assert.match(lane(html, 'doing'), /rae@example.test/);
    await saveTripTodo(1, task.id, form({title: 'Collect permit', status: 'doing', assigneeId: '11'}));
    assert.match(lane(await render(), 'doing'), /Collect permit/);
    await saveTripTodo(1, task.id, form({ title: 'Reserve permit', status: 'done', assigneeId: '' }));
    assert.deepEqual(await listTodos(db, 1, 12), [{ ...task, status: 'done', assigneeId: null }]);
    assert.match(lane(await render(), 'done'), /Reserve permit/);
    assert.deepEqual(paths, Array(4).fill('/trips/lake'));
  });

  await t.test('invalid input and wrong-trip attempts leave records unchanged', async () => {
    for (const title of ['', '   ', 'x'.repeat(201)]) await assert.rejects(addTripTodo(1, form({ title })), /title/);
    await assert.rejects(addTripTodo(1, form({ title: 'X', assigneeId: '11x' })), /trip member/);
    await assert.rejects(addTripTodo(1, form({ title: 'X', assigneeId: '13' })), { code: '23503' });
    await assert.rejects(saveTripTodo(1, task.id, form({ status: 'unknown' })), /status/);
    await assert.rejects(saveTripTodo(1, task.id, form({ status: 'doing', assigneeId: '13' })), { code: '23503' });
    await assert.rejects(saveTripTodo(2, task.id, form({ status: 'todo' })), /membership/);
    await assert.rejects(updateTodo(db, 2, 11, task.id, form({ status: 'todo' })), /not available/);
    await assert.rejects(updateTodo(db, 1, 13, task.id, form({ status: 'todo' })), /not available/);
    await assert.rejects(insertTodo(db, 1, 13, form({ title: 'X' })), /membership/);
    assert.deepEqual(await listTodos(db, 2, 11), []);
    assert.deepEqual(await listTodos(db, 1, 13), []);
    assert.deepEqual(await listTodos(db, 1, 11), [{ ...task, status: 'done', assigneeId: null }]);
  });

  await t.test('removing membership clears only that trip assignment; deleting the trip removes its tasks', async () => {
    await saveTripTodo(1, task.id, form({ status: 'doing', assigneeId: '11' }));
    await insertTodo(db, 2, 11, form({ title: 'Pack tent', assigneeId: '11' }));
    await db.query(`DELETE FROM "TripMember" WHERE "tripId" = 1 AND "userId" = 11`);
    assert.deepEqual(await listTodos(db, 1, 12), [{ ...task, status: 'doing', assigneeId: null }]);
    assert.equal((await listTodos(db, 2, 13))[0].assigneeId, 11);
    await db.query(`DELETE FROM "Trip" WHERE id = 1`);
    assert.deepEqual((await db.query(`SELECT "tripId" FROM "TripTodo"`)).rows, [{ tripId: 2 }]);
  });
});
