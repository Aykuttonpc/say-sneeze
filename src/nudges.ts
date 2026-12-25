import { nag } from './badges.ts';
import type { Nudge } from './remind.ts';
import type { Save } from './save.ts';

const TEXT: [string, string][] = [
  ['Grandma Dot is about to sneeze', "Today's photo is ready. Bring the camera."],
  ['Everyone is smiling. Fix that.', 'A new daily photo is waiting.'],
  ['The family is posing again', 'Somebody has to ruin it. Probably you.'],
  ['Uncle Gary just burped', 'You were not there. There is still time.'],
];
/** Evenings of the next days; only days without a daily photo get one, and after a week it stays quiet. */
export function plan(s: Save, now: Date, today: number): Nudge[] {
  if (s.nudge !== 'on') return [];
  return [0, 1, 2, 4, 7].flatMap((d, i) => {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 18, 30);
    if (at.getTime() <= now.getTime() + 36e5 || (d === 0 && s.daily?.day === today)) return [];
    const [title, body] = (d === 2 && nag(s)) || TEXT[(today + d + i) % TEXT.length];
    return [{ at, title, body }];
  });
}
