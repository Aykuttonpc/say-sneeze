import { MOODS, PEOPLE, personOf, type Mood, type Person } from './people.ts';
import type { Shot } from './round.ts';

export type Goal = { is: 'mood'; mood: Mood; n: number; pay: number } | { is: 'who'; who: string; n: number; pay: number } | { is: 'group' | 'points' | 'faces' | 'clean' | 'fresh'; n: number; pay: number };
const PLURAL: Record<Mood, string> = { sneeze: 'sneezes', blink: 'blinks', yawn: 'yawns', scream: 'screams', derp: 'derps', burp: 'burps' };

export function sayGoal(g: Goal): string {
  switch (g.is) {
    case 'mood': return `Catch ${g.n} ${g.n > 1 ? PLURAL[g.mood] : g.mood}`;
    case 'who': return `Ruin ${personOf(g.who).name} ${g.n} times`;
    case 'group': return `${g.n} bad faces in one photo`;
    case 'points': return `Score ${g.n.toLocaleString('en-US')}`;
    case 'faces': return `Catch ${g.n} bad faces`;
    case 'clean': return `${g.n} shots, no nice photo`;
    default: return 'Catch a face you never had';
  }
}
export function goalDone(g: Goal, shots: Shot[], fresh: number): boolean {
  const all = shots.flatMap((s) => s.faces.filter((f) => f.mood));
  switch (g.is) {
    case 'mood': return all.filter((f) => f.mood === g.mood).length >= g.n;
    case 'who': return all.filter((f) => f.who === g.who).length >= g.n;
    case 'group': return shots.some((s) => s.caught >= g.n);
    case 'points': return shots.reduce((n, s) => n + s.points, 0) >= g.n;
    case 'faces': return all.length >= g.n;
    case 'clean': return shots.length >= g.n && shots.every((s) => s.caught);
    default: return fresh > 0;
  }
}
/** `level` counts finished goals; the wishes grow slowly with it. */
export function newGoal(level: number, group: Person['group'], rand: () => number, taken: Goal[], fresh = true): Goal {
  const up = Math.min(4, Math.floor(level / 5)), pick = <T,>(l: readonly T[]) => l[Math.floor(rand() * l.length)];
  const kinds = (['mood', 'who', 'group', 'points', 'faces', 'clean', 'fresh'] as const).filter((k) => !taken.some((t) => t.is === k) && (fresh || k !== 'fresh'));
  const is = pick(kinds);
  switch (is) {
    case 'mood': return { is, mood: pick(MOODS), n: 1 + Math.min(2, up), pay: 12 + up * 4 };
    case 'who': return { is, who: pick(PEOPLE.filter((p) => p.group === group)).id, n: 2 + (up > 1 ? 1 : 0), pay: 15 + up * 4 };
    case 'group': return { is, n: up > 1 ? 4 : up || level > 2 ? 3 : 2, pay: 15 + up * 6 };
    case 'points': return { is, n: 1500 + up * 750, pay: 15 + up * 5 };
    case 'faces': return { is, n: 6 + up * 2, pay: 12 + up * 5 };
    case 'clean': return { is, n: 5 + Math.min(3, up), pay: 18 + up * 5 };
    default: return { is, n: 1, pay: 12 };
  }
}
