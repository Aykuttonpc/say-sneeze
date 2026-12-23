export const MUSIC: number = require('../assets/sounds/music.wav');
export const LADDER: number[] = [
  require('../assets/sounds/note1.m4a'), require('../assets/sounds/note2.m4a'), require('../assets/sounds/note3.m4a'),
  require('../assets/sounds/note4.m4a'), require('../assets/sounds/note5.m4a'), require('../assets/sounds/note6.m4a'),
];
export type Effect = 'tap' | 'shutter' | 'sneeze' | 'blink' | 'yawn' | 'scream' | 'derp' | 'burp' | 'all' | 'nice' | 'fired' | 'join' | 'frame' | 'fresh' | 'coins' | 'buy' | 'start';
export const EFFECTS: Record<Effect, number[]> = {
  tap: [require('../assets/sounds/tap.m4a')], shutter: [require('../assets/sounds/shutter.m4a')], sneeze: [require('../assets/sounds/sneeze.m4a')], blink: [require('../assets/sounds/blink.m4a')],
  yawn: [require('../assets/sounds/yawn.m4a')], scream: [require('../assets/sounds/scream.m4a')], derp: [require('../assets/sounds/derp.m4a')], burp: [require('../assets/sounds/burp.m4a')],
  all: [require('../assets/sounds/all.m4a')], nice: [require('../assets/sounds/nice.m4a')], fired: [require('../assets/sounds/fired.m4a')], join: [require('../assets/sounds/join.m4a')],
  frame: [require('../assets/sounds/frame.m4a')], fresh: [require('../assets/sounds/fresh.m4a')], coins: [require('../assets/sounds/coins.m4a')], buy: [require('../assets/sounds/buy.m4a')], start: [require('../assets/sounds/start.m4a')],
};
