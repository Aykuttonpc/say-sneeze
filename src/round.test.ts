import assert from 'node:assert/strict';
import test from 'node:test';
import { seeded } from './days.ts';
import { sayGoal } from './goals.ts';
import { GOODS, grant } from './goods.ts';
import { PEOPLE, type Mood } from './people.ts';
import { JOIN, LENGTH, TELL, facesAt, makeRound, pickCast, shoot, spend, type Round } from './round.ts';
import { buyPlace, endRound, moveTo, newSave, readSave, wants } from './save.ts';

const CAST = ['dot', 'gary', 'mom', 'biscuit'];
const pair = (a: [number, number, Mood], b: [number, number, Mood]): Round => ({ sitters: [a, b].map(([from, to, mood], i) => ({ who: CAST[i], join: 0, moments: [{ from, to, mood, group: false }] })) });
const TWO = pair([2, 2.5, 'sneeze'], [2.2, 2.6, 'yawn']);

test('every bad face is announced, never overlaps itself and waits until its owner has arrived', () => {
  for (let i = 0; i < 300; i++) for (const s of makeRound(seeded(i), CAST, i % 2).sitters) {
    assert.ok(s.moments.length >= 2);
    s.moments.forEach((m, k) => {
      assert.ok(m.to > m.from + 0.25);
      assert.ok(m.from - TELL > s.join);
      if (k) assert.ok(m.from - TELL > s.moments[k - 1].to, `seed ${i}`);
    });
  }
});
test('everybody looks bad together at least three times a round', () => {
  for (let i = 0; i < 300; i++) {
    const r = makeRound(seeded(i), CAST), hits = new Set<number>();
    for (let t = 0; t < LENGTH; t += 0.02) { const f = facesAt(r, t); if (f.every((x) => x.mood)) hits.add(Math.round(t / 2)); }
    assert.ok(hits.size >= 3, `seed ${i}: ${hits.size}`);
  }
});
test('people walk in one by one', () => {
  const r = makeRound(seeded(1), CAST);
  assert.deepEqual([1, JOIN[2] + 0.1, 20].map((t) => facesAt(r, t).length), [2, 3, 4]);
});
test('more faces are worth far more, and a miss says by how much', () => {
  assert.deepEqual([[2.1, 0], [2.3, 0], [2.3, 9]].map(([t, c]) => shoot(TWO, t, c).points), [100, 800, 1200]);
  const late = shoot(TWO, 2.7, 0);
  assert.equal(late.caught, 0);
  assert.ok(Math.abs(late.off! - 0.1) < 1e-9);
  assert.ok(shoot(TWO, 1.9, 0).off! < 0);
  assert.equal(shoot(TWO, 1, 0).off, null);
});
test('a round fills the album, pays goals once and hands out new ones', () => {
  const shots = [shoot(TWO, 2.3, 0)], t = endRound(newSave(), shots, seeded(1));
  assert.deepEqual([t.goals.length, t.fresh.length, t.save.goals.length, wants(t.save, 'dot').length, t.coins], [2, 2, 3, 5, 8 + 35 + 4]);
  assert.equal(new Set(t.save.goals.map((g) => g.is)).size, 3);
  assert.equal(endRound(t.save, shots, seeded(1)).fresh.length, 0);
});
test('goals fit their line and stay possible with eight photos', () => {
  const rand = seeded(5);
  let s = newSave();
  for (let i = 0; i < 400; i++) {
    s = endRound({ ...s, done: i, goals: s.goals.slice(1) }, [], rand).save;
    for (const g of s.goals) { assert.ok(sayGoal(g).length <= 28, sayGoal(g)); if (g.is === 'clean') assert.ok(g.n <= 8); }
  }
});
test('moving to another album page leaves no goal about people who are not there', () => {
  for (let i = 0; i < 50; i++) for (const g of moveTo({ ...newSave(), goals: [{ is: 'who', who: 'dot', n: 2, pay: 5 }] }, 'altar', seeded(i)).goals) if (g.is === 'who') assert.equal(PEOPLE.find((p) => p.id === g.who)!.group, 'wedding');
});
test('people with missing faces come up more often', () => {
  let n = 0;
  for (let i = 0; i < 400; i++) if (pickCast('family', (w) => (w === 'zoe' ? 6 : 0), seeded(i)).includes('zoe')) n++;
  assert.ok(n > 250, `${n}`);
});
test('buying', () => {
  assert.equal(buyPlace(newSave(), 'beach'), null);
  assert.equal(buyPlace({ ...newSave(), coins: 70 }, 'beach')!.coins, 10);
  assert.equal(buyPlace({ ...newSave(), coins: 1e6 }, 'altar'), null);
  for (const g of GOODS) { const once = grant(newSave(), g.sku); assert.deepEqual(once.packs, g.gives); assert.equal(grant(once, g.sku), once); }
  assert.equal(grant(newSave(), 'nope').packs.length, 0);
});
test('a broken save never stops the game', () => {
  for (const t of [null, '', '{', '{}', '{"v":1,"coins":"x"}', '{"v":1,"goals":3}']) assert.equal(readSave(t).coins, 0);
  const s = { ...newSave(), coins: 5 };
  assert.deepEqual(readSave(JSON.stringify(s)), s);
});
test('one bad face cannot be photographed twice', () => {
  const r = pair([2, 2.5, 'sneeze'], [2.2, 2.6, 'yawn']);
  assert.equal(shoot(r, 2.3, 0).caught, 2);
  spend(r, 2.3);
  assert.equal(shoot(r, 2.32, 0).caught, 0);
});
