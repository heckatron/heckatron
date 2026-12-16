// Run with tests/run-trip-planning.sh against its disposable local database.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import pg from 'pg';
import { membership, redeemTripInvite, removeParticipant, decisionSchema, recordDecision } from '../src/lib/trip-planning.ts';

test('planning history and removal stay tied to the trip', async () => {
  assert.ok(process.env.PLANNING_TEST_SOCKET, 'Use tests/run-trip-planning.sh');
  const db = new pg.Pool({host: process.env.PLANNING_TEST_SOCKET, database:'postgres', user:'planner_test'});
  try {
    const init = await readFile(new URL('../src/lib/init-db.ts', import.meta.url), 'utf8');
    for (const [, sql] of init.matchAll(/await run\(`([^`]+)`\)/g)) await db.query(sql);
    await db.query(decisionSchema);
    await db.query(`INSERT INTO "User" (email) VALUES ('planner@example.test'), ('member@example.test'), ('other@example.test');
      INSERT INTO "Trip" (slug,name,type,year,"organizerId") VALUES ('one','One','bwca',2027,1),('two','Two','bwca',2027,3);
      INSERT INTO "TripMember" ("tripId","userId",role) VALUES (1,1,'organizer'),(2,3,'organizer'),(2,2,'member');
      INSERT INTO "TripInvite" ("tripId",email) VALUES (1,'member@example.test')`);
    assert.equal(await redeemTripInvite(db,1,3),false);
    assert.equal(await redeemTripInvite(db,1,2),true);
    assert.equal((await membership(db,1,2)).isPlanner,false);
    await recordDecision(db,1,2,'Launch before sunrise','Avoid the afternoon wind.');
    assert.equal(await removeParticipant(db,1,2,1),false);
    assert.equal(await removeParticipant(db,1,3,2),false);
    assert.equal(await removeParticipant(db,1,1,1),false);
    assert.equal(await removeParticipant(db,1,1,2),true);
    assert.equal(await membership(db,1,2),undefined);
    assert.ok(await membership(db,2,2));
    assert.equal(await redeemTripInvite(db,1,2),false);
    await assert.rejects(recordDecision(db,1,2,'New decision',''), /membership/);
    const {rows:[entry]} = await db.query('SELECT * FROM "TripDecision"');
    assert.equal(entry.authorId,2); assert.equal(entry.decision,'Launch before sunrise'); assert.ok(entry.createdAt);
    await db.query(`INSERT INTO "TripInvite" ("tripId",email) VALUES (1,'member@example.test')`);
    assert.equal(await redeemTripInvite(db,1,2),true);
  } finally { await db.end(); }
});
