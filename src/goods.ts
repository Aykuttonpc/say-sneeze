import type { Pack } from './people.ts';
import type { Save } from './save.ts';

export const SITE = 'https://aykuttonpc.github.io/say-sneeze/';
export type Good = { sku: string; name: string; line: string; usd: string; gives: Pack[]; color: string };
export const GOODS: Good[] = [
  { sku: 'whole_album', name: 'Whole Album', line: 'All three below, for less', usd: '$4.99', gives: ['office', 'wedding', 'frames'], color: '#FF6B6B' },
  { sku: 'wedding_disaster', name: 'Wedding Disaster', line: '6 guests, 36 faces, 3 places', usd: '$2.99', gives: ['wedding'], color: '#FF4D8D' },
  { sku: 'office_party', name: 'Office Party', line: '4 coworkers, 24 faces, 2 places', usd: '$1.99', gives: ['office'], color: '#2D9CDB' },
  { sku: 'frames_filters', name: 'Frames & Filters', line: '12 frames for your worst photos', usd: '$0.99', gives: ['frames'], color: '#7B2CBF' },
];
export const SKUS = GOODS.map((g) => g.sku);
export const AGAIN: string[] = [];
export const hasGood = (s: Save, g: Good) => g.gives.every((p) => s.packs.includes(p));
/** The store can report one payment many times, so a second time returns the same save. */
export function grant(s: Save, sku: string): Save {
  const g = GOODS.find((x) => x.sku === sku);
  return !g || hasGood(s, g) ? s : { ...s, packs: [...new Set([...s.packs, ...g.gives])] };
}
/** Parts that can be tried for one round, best first. */
export const TRY = ['wedding_disaster', 'frames_filters', 'office_party'];
export const untried = (s: Save) => TRY.filter((sku) => !s.tried.includes(sku) && !hasGood(s, GOODS.find((g) => g.sku === sku)!));
/** What the round looks like with this pack. It is shown for a free round and only kept after a payment. */
export const lend = (s: Save, sku: string): Save => (sku === 'wedding_disaster' ? { ...s, place: 'altar' } : sku === 'office_party' ? { ...s, place: 'party' } : { ...s, frame: 'fame' });
