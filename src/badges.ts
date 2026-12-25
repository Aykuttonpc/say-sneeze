import { closest, type Badge } from './climb.ts';
import type { Shot } from './round.ts';
import type { Save } from './save.ts';

const found = (s: Save) => Object.values(s.album).reduce((n, row) => n + row.filter(Boolean).length, 0);
export const BADGES: readonly Badge<Save>[] = [
  { id: 'album', name: 'Face Collector', what: (n) => `Find ${n} album faces`, at: [6, 20, 48], of: found },
  { id: 'faces', name: 'Mood Ruiner', what: (n) => `Catch ${n.toLocaleString('en-US')} bad faces`, at: [25, 250, 1000], of: (s) => s.faces },
  { id: 'groups', name: 'Group Disaster', what: (n) => `${n} photos with 3 faces`, at: [3, 25, 100], of: (s) => s.groups },
  { id: 'rounds', name: 'Paparazzi', what: (n) => `Shoot ${n} rolls`, at: [5, 40, 150], of: (s) => s.rounds },
  { id: 'best', name: 'Masterpiece', what: (n) => `${n.toLocaleString('en-US')} in one roll`, at: [2000, 4000, 7000], of: (s) => s.best },
  { id: 'most', name: 'Perfect Chaos', what: (n) => `${n} faces in one photo`, at: [2, 3, 4], of: (s) => s.most },
  { id: 'jobs', name: 'Hired Again', what: (n) => `Finish ${n} jobs`, at: [5, 40, 150], of: (s) => s.done },
  { id: 'places', name: 'On Location', what: (n) => (n === 1 ? 'Buy a new place' : `Buy ${n} places`), at: [1, 3, 6], of: (s) => s.places.length - 1 },
  { id: 'days', name: 'Family Friend', what: (n) => `Daily photo on ${n} days`, at: [3, 7, 30], of: (s) => s.streak.days },
];
export const prizeOf = (tier: number) => [25, 70, 180][tier];
/** What one roll adds to the counters the album cannot show. */
export const noted = (s: Save, shots: Shot[]) => ({ faces: s.faces + shots.reduce((n, x) => n + x.caught, 0), groups: s.groups + shots.filter((x) => x.caught >= 3).length });
/** The reminder after two quiet days is about the badge the player nearly has. */
export function nag(s: Save): [string, string] | null {
  const near = closest(s, BADGES);
  return near ? [`So close to the ${near.badge.name} badge`, `${near.badge.what(near.step.need)}. You are at ${near.step.have.toLocaleString('en-US')}.`] : null;
}
