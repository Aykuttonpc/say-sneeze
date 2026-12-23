import { shuffled } from './days.ts';
import { MOODS, PEOPLE, type Mood, type Person } from './people.ts';

export const LENGTH = 30, FILM = 8, TELL = 0.35, STRIKES = 3, JOIN = [0, 0, 8, 18];
export type Moment = { from: number; to: number; mood: Mood; group: boolean };
export type Sitter = { who: string; join: number; moments: Moment[] };
export type Round = { sitters: Sitter[] };
export type Seen = { who: string; mood: Mood | null; tell: boolean };
export type Shot = { faces: Seen[]; caught: number; all: boolean; points: number; off: number | null };

/** Faces the album still needs come up more often, so a round nearly always has something new to catch. */
export function pickCast(group: Person['group'], missing: (who: string) => number, rand: () => number, n = 4): string[] {
  const list = PEOPLE.filter((p) => p.group === group).map((p) => ({ id: p.id, w: missing(p.id) / 6 + rand() * 1.4 }));
  return list.sort((a, b) => b.w - a.w).slice(0, n).map((p) => p.id);
}

/** `ease` 1 holds a bad face longer, for the first rounds. */
export function makeRound(rand: () => number, cast: string[], ease = 0, want: (who: string) => Mood[] = () => [], length = LENGTH): Round {
  const holdAt = (t: number) => 0.56 - 0.24 * Math.min(1, t / LENGTH) + 0.2 * ease;
  const groups: number[] = [];
  for (let t = 4.6 + rand() * 0.8; t < length - 1; t += 5 + rand() * 0.9) groups.push(t);
  const sitters = cast.map((who, i): Sitter => {
    const join = JOIN[i] ?? 0, moments: Moment[] = [];
    let bag: Mood[] = [];
    const mood = () => {
      const list = want(who);
      if (list.length && rand() < 0.5) return list[Math.floor(rand() * list.length)];
      if (!bag.length) bag = shuffled(MOODS, rand);
      return bag.pop()!;
    };
    const add = (from: number, hold: number, group: boolean) => moments.push({ from, to: from + hold, mood: mood(), group });
    let t = join + 1.1 + rand() * 1.4 + i * 0.35;
    for (const g of [...groups.filter((x) => x > join + 1.5), Infinity]) {
      while (t + holdAt(t) + 1.1 < Math.min(g, length)) { add(t, holdAt(t), false); t += holdAt(t) + TELL + 1.3 + rand() * 1.5; }
      if (g < length) { const hold = Math.max(0.4, holdAt(g)); add(g + rand() * 0.08, hold, true); t = g + hold + TELL + 1.2 + rand() * 1.3; }
    }
    return { who, join, moments };
  });
  return { sitters };
}

export function seenAt(s: Sitter, t: number): Seen {
  for (const m of s.moments) if (t >= m.from - TELL && t < m.to) return { who: s.who, mood: t >= m.from ? m.mood : null, tell: t < m.from };
  return { who: s.who, mood: null, tell: false };
}
export const facesAt = (r: Round, t: number) => r.sitters.filter((s) => t >= s.join).map((s) => seenAt(s, t));
export const keyOf = (faces: Seen[]) => faces.map((f) => f.who + (f.mood ?? (f.tell ? '?' : ''))).join();

/** `off` says how far a miss was: positive is late, negative is early. */
export function shoot(r: Round, t: number, chain: number): Shot {
  const faces = facesAt(r, t), caught = faces.filter((f) => f.mood).length, all = caught > 1 && caught === faces.length;
  let off: number | null = null;
  if (!caught) for (const s of r.sitters) for (const m of s.moments) {
    const d = t < m.from ? t - m.from : t - m.to;
    if (t >= s.join && Math.abs(d) < 0.6 && (off === null || Math.abs(d) < Math.abs(off))) off = d;
  }
  return { faces, caught, all, points: Math.round(100 * caught * caught * (all ? 2 : 1) * (1 + 0.1 * Math.min(5, chain))), off };
}
/** A face pulls itself together once it is on film, so one sneeze is worth one shot. */
export function spend(r: Round, t: number) {
  for (const s of r.sitters) s.moments = s.moments.filter((m) => t < m.from || t >= m.to);
}
export const nextChain = (chain: number, shot: Shot) => (shot.caught >= 2 ? chain + 1 : 0);
export const timing = (off: number) => `${Math.max(0.01, Math.abs(off)).toFixed(2)}s ${off > 0 ? 'late' : 'early'}`;
export const bestOf = (shots: Shot[]) => shots.reduce<Shot | null>((b, s) => (s.caught && (!b || s.points > b.points) ? s : b), null);
