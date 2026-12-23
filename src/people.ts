export type Pack = 'office' | 'wedding' | 'frames';
export type Hair = 'bun' | 'bald' | 'bob' | 'comb' | 'cap' | 'curl' | 'ears' | 'pony' | 'power' | 'mop' | 'headset' | 'flat' | 'veil' | 'slick' | 'spikes' | 'flowers' | 'beanie' | 'hat';
export type Person = { id: string; name: string; group: 'family' | 'office' | 'wedding'; skin: string; hair: Hair; tone: string; shirt: string; trim: string; extra?: 'glasses' | 'mustache' | 'beard' | 'freckles' | 'pearls' | 'pacifier' | 'dog' | 'tie' | 'bow'; wide?: number; small?: boolean };

export const PEOPLE: Person[] = [
  { id: 'dot', name: 'Grandma Dot', group: 'family', skin: '#FFD3B0', hair: 'bun', tone: '#D9D4F0', shirt: '#9B5DE5', trim: '#F15BB5', extra: 'glasses' },
  { id: 'gary', name: 'Uncle Gary', group: 'family', skin: '#F7B58B', hair: 'bald', tone: '#8A4B2A', shirt: '#FF6B35', trim: '#FFE066', extra: 'mustache', wide: 1.12 },
  { id: 'mom', name: 'Mom', group: 'family', skin: '#C98457', hair: 'bob', tone: '#3A1F2B', shirt: '#3BCEAC', trim: '#FFFFFF', extra: 'pearls' },
  { id: 'dad', name: 'Dad', group: 'family', skin: '#B97246', hair: 'comb', tone: '#2B1B18', shirt: '#2D7DD2', trim: '#F45D01', extra: 'tie' },
  { id: 'zoe', name: 'Zoe', group: 'family', skin: '#D99667', hair: 'pony', tone: '#FF3E8A', shirt: '#2B2D42', trim: '#3BF4FB', extra: 'freckles' },
  { id: 'max', name: 'Baby Max', group: 'family', skin: '#FFC9A3', hair: 'curl', tone: '#E8902F', shirt: '#7BDFF2', trim: '#FFFFFF', extra: 'pacifier', small: true, wide: 1.08 },
  { id: 'walt', name: 'Grandpa Walt', group: 'family', skin: '#F2C39B', hair: 'cap', tone: '#D94F30', shirt: '#6A994E', trim: '#F2E8CF', extra: 'beard' },
  { id: 'biscuit', name: 'Biscuit', group: 'family', skin: '#E9A95B', hair: 'ears', tone: '#8C5626', shirt: '#EF233C', trim: '#FFD23F', extra: 'dog', small: true, wide: 1.1 },
  { id: 'brenda', name: 'Boss Brenda', group: 'office', skin: '#EDB48C', hair: 'power', tone: '#E0B33C', shirt: '#C1121F', trim: '#FFFFFF', extra: 'pearls' },
  { id: 'kyle', name: 'Intern Kyle', group: 'office', skin: '#FFD0AC', hair: 'mop', tone: '#B5651D', shirt: '#A2D2FF', trim: '#3A86FF', extra: 'freckles' },
  { id: 'steve', name: 'IT Steve', group: 'office', skin: '#9C5C37', hair: 'headset', tone: '#1B1B1E', shirt: '#4D908E', trim: '#F9C74F', extra: 'beard', wide: 1.1 },
  { id: 'linda', name: 'HR Linda', group: 'office', skin: '#D79A6E', hair: 'flat', tone: '#6B2737', shirt: '#B8A1F5', trim: '#FFFFFF', extra: 'glasses' },
  { id: 'bride', name: 'The Bride', group: 'wedding', skin: '#F3BE95', hair: 'veil', tone: '#7A3B1E', shirt: '#FFFFFF', trim: '#FFB3C6', extra: 'pearls' },
  { id: 'groom', name: 'The Groom', group: 'wedding', skin: '#A5673F', hair: 'slick', tone: '#17131F', shirt: '#22223B', trim: '#FFFFFF', extra: 'bow' },
  { id: 'chad', name: 'Best Man Chad', group: 'wedding', skin: '#F6B78B', hair: 'spikes', tone: '#F4C430', shirt: '#0081A7', trim: '#FED9B7', extra: 'bow', wide: 1.1 },
  { id: 'lily', name: 'Flower Girl', group: 'wedding', skin: '#8D5230', hair: 'flowers', tone: '#24130D', shirt: '#FF8FAB', trim: '#FFFFFF', small: true },
  { id: 'ex', name: 'The Ex', group: 'wedding', skin: '#FFCFA8', hair: 'beanie', tone: '#386641', shirt: '#6D597A', trim: '#E56B6F', extra: 'beard' },
  { id: 'inlaw', name: 'Mother-in-Law', group: 'wedding', skin: '#E9B48F', hair: 'hat', tone: '#7209B7', shirt: '#4361EE', trim: '#F72585', extra: 'pearls' },
];
export const personOf = (id: string) => PEOPLE.find((p) => p.id === id)!;
export const MOODS = ['sneeze', 'blink', 'yawn', 'scream', 'derp', 'burp'] as const;
export type Mood = (typeof MOODS)[number];

export type Place = { id: string; name: string; group: Person['group']; price: number };
/** A price below zero comes with a pack. */
export const PLACES: Place[] = [
  { id: 'studio', name: 'Mall Studio', group: 'family', price: 0 },
  { id: 'beach', name: 'Beach Day', group: 'family', price: 60 },
  { id: 'dentist', name: 'The Dentist', group: 'family', price: 120 },
  { id: 'xmas', name: 'Sweater Night', group: 'family', price: 200 },
  { id: 'coaster', name: 'Coaster Cam', group: 'family', price: 300 },
  { id: 'haunted', name: 'Spooky House', group: 'family', price: 450 },
  { id: 'space', name: 'Moon Trip', group: 'family', price: 600 },
  { id: 'cubicle', name: 'Cubicles', group: 'office', price: -1 },
  { id: 'party', name: 'Pizza Friday', group: 'office', price: -1 },
  { id: 'altar', name: 'The Altar', group: 'wedding', price: -1 },
  { id: 'cake', name: 'Cake Table', group: 'wedding', price: -1 },
  { id: 'disco', name: 'Dance Floor', group: 'wedding', price: -1 },
];
export const placeOf = (id: string) => PLACES.find((p) => p.id === id) ?? PLACES[0];

export type Frame = { id: string; name: string; paper: string; mark: string; pattern: 'none' | 'dots' | 'stripes' | 'zig' | 'hearts' | 'stars'; tint?: string };
export const FRAMES: Frame[] = [
  { id: 'plain', name: 'Instant', paper: '#FFFFFF', mark: '#FFFFFF', pattern: 'none' },
  { id: 'dots', name: 'Polka', paper: '#FF6B6B', mark: '#FFE066', pattern: 'dots' },
  { id: 'candy', name: 'Candy', paper: '#FFFFFF', mark: '#FF4D8D', pattern: 'stripes' },
  { id: 'comic', name: 'Comic', paper: '#FFD23F', mark: '#1F1A38', pattern: 'zig' },
  { id: 'love', name: 'True Love', paper: '#FFC2D9', mark: '#E5174D', pattern: 'hearts' },
  { id: 'fame', name: 'Hall of Fame', paper: '#4B3F72', mark: '#FFD23F', pattern: 'stars' },
  { id: 'gold', name: 'Museum', paper: '#D79B1E', mark: '#FFE58A', pattern: 'dots' },
  { id: 'old', name: '1974', paper: '#F3E2BF', mark: '#C9A66B', pattern: 'none', tint: '#B8741A55' },
  { id: 'night', name: 'Night Vision', paper: '#0B2B1B', mark: '#38E07B', pattern: 'stripes', tint: '#17D66866' },
  { id: 'heat', name: 'Heat Cam', paper: '#2A0A5E', mark: '#FF7A00', pattern: 'zig', tint: '#FF2D0055' },
  { id: 'ice', name: 'Freezer', paper: '#BDEBFF', mark: '#FFFFFF', pattern: 'stars', tint: '#2AA8FF55' },
  { id: 'crime', name: 'Evidence', paper: '#FFE600', mark: '#111111', pattern: 'stripes' },
  { id: 'vapor', name: 'Mall Goth', paper: '#7B2CBF', mark: '#3BF4FB', pattern: 'zig', tint: '#C22CFF44' },
];
export const frameOf = (id: string) => FRAMES.find((f) => f.id === id) ?? FRAMES[0];
