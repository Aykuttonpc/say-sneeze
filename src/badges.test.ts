import assert from 'node:assert/strict';
import test from 'node:test';
import { BADGES, prizeOf } from './badges.ts';
import { claim, closest, stepOf, waiting } from './climb.ts';
import { plan } from './nudges.ts';
import type { Shot } from './round.ts';
import { endRound, newSave, readSave } from './save.ts';

const shot = (caught: number): Shot => ({ faces: ['dot', 'gary', 'zoe', 'biscuit'].slice(0, caught).map((who) => ({ who, mood: 'sneeze' as const })) as Shot['faces'], caught, all: caught === 4, points: caught * 100, off: null });
test('an old save gets the new counters and keeps what it had', () => {
  const { faces, groups, badges, ...old } = { ...newSave(), coins: 77, rounds: 9 };
  const s = readSave(JSON.stringify(old));
  assert.equal(s.coins, 77); assert.equal(s.faces, 0); assert.deepEqual(s.badges, {}); assert.equal(waiting(s, BADGES), 1);
});
test('one roll counts faces and groups', () => {
  const s = endRound(newSave(), [shot(1), shot(3), shot(4), shot(0)], () => 0.5).save;
  assert.equal(s.faces, 8); assert.equal(s.groups, 2); assert.equal(s.most, 4);
});
test('steps are collected one at a time and only once', () => {
  const b = BADGES.find((x) => x.id === 'most')!; let s = { ...newSave(), most: 3 };
  s = claim(s, b); s = claim(s, b); assert.equal(stepOf(s, b).tier, 2); assert.equal(claim(s, b), s);
});
test('every badge climbs and every text fits', () => {
  for (const b of BADGES) { assert.ok(b.at[0] < b.at[1] && b.at[1] < b.at[2]); for (const n of b.at) assert.ok(b.what(n).length <= 26, b.what(n)); }
  assert.ok(prizeOf(0) < prizeOf(1) && prizeOf(1) < prizeOf(2)); assert.equal(closest(newSave(), BADGES), null);
});
test('the third reminder names the nearest badge', () => {
  const at = new Date(2027, 0, 5, 12), list = plan({ ...newSave(), nudge: 'on', faces: 20 }, at, 13);
  assert.equal(list.length, 5); assert.ok(list[2].title.includes('Mood Ruiner')); assert.ok(!plan({ ...newSave(), nudge: 'on' }, at, 13)[2].title.includes('badge'));
});
