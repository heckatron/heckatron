import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createJiti } from 'jiti';
import pg from 'pg';

test('a trip visit refreshes a renamed member without replacing their identity', async t => {
  const host = process.env.PLANNING_TEST_SOCKET;
  assert.ok(host?.startsWith('/'), 'Run bash tests/run-trip-planning.sh');
  const db = new pg.Pool({host, database:'postgres', user:'planner_test', max:1});
  t.after(() => db.end());
  await db.query(`CREATE TEMP TABLE "User" (id serial PRIMARY KEY, email text UNIQUE NOT NULL, name text, image text, "clerkId" text UNIQUE, "updatedAt" timestamptz NOT NULL);
    CREATE TEMP TABLE members ("userId" int)`);
  let fullName = 'Before', offline = false;
  const jiti = createJiti(import.meta.url, {fsCache:false, virtualModules:{
    './pool': {__esModule:true, default:db},
    '@clerk/nextjs/server': {async clerkClient() {return {users:{async getUser() {
      if (offline) throw Error('offline');
      return {fullName, emailAddresses:[{emailAddress:'member@example.test'}]};
    }}};}},
  }});
  const {getOrCreateDbUser} = jiti('../src/lib/clerk-user.ts');
  const identity = await getOrCreateDbUser('user_member',true);
  await db.query('INSERT INTO members VALUES ($1)',[identity.id]);
  const member = async () => (await db.query('SELECT u.id, u.name, u.xmin::text AS version FROM members m JOIN "User" u ON u.id=m."userId"')).rows[0];
  fullName = 'After';
  assert.deepEqual(await getOrCreateDbUser('user_member',true),identity);
  const renamed = await member();
  assert.equal(renamed.name,'After'); assert.equal(renamed.id,identity.id);
  await getOrCreateDbUser('user_member',true);
  assert.deepEqual(await member(),renamed,'unchanged names should not rewrite the row');
  offline=true;
  assert.deepEqual(await getOrCreateDbUser('user_member',true),identity);
  assert.deepEqual(await member(),renamed);
  offline=false; fullName=null;
  await getOrCreateDbUser('user_member',true);
  assert.equal((await member()).name,null);
});
