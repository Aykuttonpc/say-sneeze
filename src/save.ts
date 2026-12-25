import { noted } from './badges.ts';
import { noStreak, visit, type Streak } from './days.ts';
import { goalDone, newGoal, type Goal } from './goals.ts';
import { FRAMES, MOODS, PEOPLE, PLACES, placeOf, type Mood, type Pack } from './people.ts';
import type { Shot } from './round.ts';

export type Save = {
  v: 1; coins: number; rounds: number; best: number; most: number; album: Record<string, number[]>; places: string[]; place: string; packs: Pack[]; tried: string[]; frame: string;
  goals: Goal[]; done: number; streak: Streak; daily: { day: number; score: number; most: number } | null; nudge: 'new' | 'on' | 'off';
  faces: number; groups: number; badges: Record<string, number>;
};
export const newSave = (): Save => ({
  v: 1, coins: 0, rounds: 0, best: 0, most: 0, album: {}, places: ['studio'], place: 'studio', packs: [], tried: [], frame: 'plain',
  goals: [{ is: 'mood', mood: 'sneeze', n: 1, pay: 15 }, { is: 'group', n: 2, pay: 20 }, { is: 'faces', n: 5, pay: 20 }], done: 0, streak: noStreak(), daily: null, nudge: 'new', faces: 0, groups: 0, badges: {},
});

export function readSave(text: string | null): Save {
  const s = newSave();
  try {
    const o = JSON.parse(text ?? '') as Save;
    if (o?.v !== 1) return s;
    const out = { ...s, ...o };
    const good = [out.coins, out.rounds, out.best, out.most, out.done, out.faces, out.groups].every(Number.isFinite) && [out.places, out.packs, out.tried, out.goals].every(Array.isArray) && !!out.streak && !!out.album && !!out.badges;
    return good ? out : s;
  } catch { return s; }
}

/** 0 not caught, 1 caught, 2 caught together with at least two others. */
export const cell = (s: Save, who: string, mood: Mood) => s.album[who]?.[MOODS.indexOf(mood)] ?? 0;
export const wants = (s: Save, who: string): Mood[] => MOODS.filter((m) => !cell(s, who, m));
export const caughtIn = (s: Save, group: string) => PEOPLE.filter((p) => p.group === group).reduce((n, p) => n + 6 - wants(s, p.id).length, 0);
export const owns = (s: Save, place: string) => { const p = placeOf(place); return p.group === 'family' ? s.places.includes(place) : s.packs.includes(p.group); };
/** Every bought place adds a little pay, so coins keep a use. */
export const payUp = (s: Save) => 1 + 0.1 * (s.places.length - 1);

export type Took = { save: Save; fresh: { who: string; mood: Mood }[]; rows: string[]; goals: Goal[]; coins: number; score: number; record: boolean };
export function endRound(s: Save, shots: Shot[], rand: () => number, day: number | null = null): Took {
  const album = { ...s.album }, fresh: Took['fresh'] = [], rows: string[] = [];
  for (const shot of shots) for (const f of shot.faces) {
    if (!f.mood) continue;
    const row = [...(album[f.who] ?? [0, 0, 0, 0, 0, 0])], i = MOODS.indexOf(f.mood), was = row[i];
    row[i] = Math.max(was, shot.caught >= 3 ? 2 : 1);
    if (!was) { fresh.push({ who: f.who, mood: f.mood }); if (row.every(Boolean)) rows.push(f.who); }
    album[f.who] = row;
  }
  const score = shots.reduce((n, x) => n + x.points, 0), group = placeOf(s.place).group, left = PEOPLE.some((p) => p.group === group && !(album[p.id] ?? []).every(Boolean)) || PEOPLE.some((p) => p.group === group && !album[p.id]);
  const done = s.goals.filter((g) => goalDone(g, shots, fresh.length)), goals = s.goals.filter((g) => !done.includes(g));
  while (goals.length < 3) goals.push(newGoal(s.done + done.length, group, rand, goals, left));
  const coins = Math.round((score / 100) * payUp(s)) + done.reduce((n, g) => n + g.pay, 0) + rows.length * 40 + fresh.length * 2;
  const most = Math.max(0, ...shots.map((x) => x.caught)), own = day === null;
  const save: Save = {
    ...s, ...noted(s, shots), album, goals, done: s.done + done.length, coins: s.coins + coins, rounds: s.rounds + 1, best: own ? Math.max(s.best, score) : s.best, most: Math.max(s.most, most),
    streak: own ? s.streak : visit(s.streak, day), daily: own ? s.daily : { day, score, most },
  };
  return { save, fresh, rows, goals: done, coins, score, record: own && s.rounds > 0 && score > s.best };
}
/** Goals about people from another album page cannot be done here, so moving swaps them. */
export function moveTo(s: Save, id: string, rand: () => number): Save {
  const group = placeOf(id).group, goals = s.goals.filter((g) => g.is !== 'who' || PEOPLE.some((p) => p.id === g.who && p.group === group));
  while (goals.length < 3) goals.push(newGoal(s.done, group, rand, goals));
  return { ...s, place: id, goals };
}
export function buyPlace(s: Save, id: string): Save | null {
  const p = PLACES.find((x) => x.id === id);
  return !p || p.price <= 0 || s.places.includes(id) || s.coins < p.price ? null : { ...s, coins: s.coins - p.price, places: [...s.places, id] };
}
export const nextPlace = (s: Save) => PLACES.find((p) => p.price > 0 && !s.places.includes(p.id)) ?? null;
export const hasFrame = (s: Save, id: string) => id === FRAMES[0].id || s.packs.includes('frames');
