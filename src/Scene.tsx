import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Path, Pattern, Rect } from 'react-native-svg';
import { Bust, LINE } from './Face';
import { frameOf, personOf, placeOf, type Frame } from './people';
import type { Seen, Shot } from './round';

/** wall, second wall colour, floor, button colour */
export const TINT: Record<string, [string, string, string, string]> = {
  studio: ['#3BCEAC', '#28B896', '#4B3F72', '#FF6B6B'], beach: ['#34C6F4', '#FFE066', '#FFD37A', '#FF6B6B'], dentist: ['#A8F0E4', '#83DFD2', '#FFFFFF', '#FF4D8D'],
  xmas: ['#D7263D', '#B81B31', '#1B7F4B', '#FFD23F'], coaster: ['#FF8A3D', '#FFB347', '#5B2A86', '#3BCEAC'], haunted: ['#5A2A82', '#46206A', '#2B1645', '#FF8A3D'], space: ['#231A5C', '#2F2478', '#C9C6E8', '#FF4D8D'],
  cubicle: ['#8FB8DE', '#7AA6D0', '#5C6B8A', '#FF6B6B'], party: ['#FF6B6B', '#FF8383', '#7A3E1D', '#3BCEAC'], altar: ['#FFC2D9', '#FFAFCB', '#FFFFFF', '#FF4D8D'], cake: ['#B8A1F5', '#A58BEE', '#FFFFFF', '#FF4D8D'], disco: ['#2A1A6E', '#3C268F', '#FF3EA5', '#3BF4FB'],
};
const out = { stroke: LINE, strokeWidth: 6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const many = (n: number, f: (i: number) => React.ReactNode) => Array.from({ length: n }, (_, i) => f(i));

function Props({ id }: { id: string }) {
  switch (id) {
    case 'studio': return <>{many(6, (i) => <Path key={i} d={`M${20 + i * 72} 150 l24 -34 l24 34 l24 -34`} fill="none" stroke={['#FFD23F', '#FF6B6B'][i % 2]} strokeWidth={9} strokeLinecap="round" transform={`translate(0 ${i % 2 ? 150 : 0})`} />)}{many(5, (i) => <Circle key={i} cx={40 + i * 82} cy={230 - (i % 2) * 170} r={17} fill="none" stroke="#FFF" strokeWidth={9} />)}</>;
    case 'beach': return <><Circle cx={322} cy={96} r={46} fill="#FFD23F" {...out} /><Path d="M0 330 Q50 310 100 330 T200 330 T300 330 T400 330 V420 H0Z" fill="#1286C8" /><Path d="M52 420 Q74 300 46 200" fill="none" stroke="#8C5626" strokeWidth={22} strokeLinecap="round" />{[[-70, 20], [-46, -46], [30, -62], [84, -14], [66, 50]].map(([x, y], i) => <Path key={i} d={`M46 200 Q${46 + x * 0.5} ${200 + y - 26} ${46 + x} ${200 + y} Q${46 + x * 0.5} ${200 + y + 12} 46 200Z`} fill="#22B573" {...out} strokeWidth={5} />)}</>;
    case 'dentist': return <><Rect x={40} y={60} width={96} height={116} rx={10} fill="#fff" {...out} />{['E', 'F P', 'T O Z'].map((t, i) => <Path key={t} d={`M${80 - i * 12} ${88 + i * 32} h${16 + i * 24}`} stroke={LINE} strokeWidth={14 - i * 4} />)}<Path d="M286 76 Q312 56 338 76 Q364 100 344 134 L334 176 Q326 184 322 160 Q312 146 304 160 Q300 184 290 176 L280 134 Q260 100 286 76Z" fill="#fff" {...out} /><Circle cx={300} cy={108} r={5} fill={LINE} /><Circle cx={326} cy={108} r={5} fill={LINE} /><Path d="M300 124 Q313 136 326 124" fill="none" {...out} strokeWidth={4} /></>;
    case 'xmas': return <>{many(9, (i) => <Circle key={i} cx={24 + i * 44} cy={56 + 22 * Math.sin((i / 8) * Math.PI)} r={12} fill={['#FFD23F', '#3BCEAC', '#fff'][i % 3]} {...out} strokeWidth={4} />)}<Path d="M338 120 L290 210 H314 L276 290 H400 L362 210 H386Z" fill="#1FA35C" {...out} /><Path d="M338 92 l8 18 l20 2 l-15 13 l5 20 l-18 -11 l-18 11 l5 -20 l-15 -13 l20 -2Z" fill="#FFD23F" {...out} strokeWidth={4} />{many(12, (i) => <Circle key={i} cx={(i * 97) % 400} cy={120 + ((i * 61) % 260)} r={6} fill="#fff" opacity={0.8} />)}</>;
    case 'coaster': return <><Path d="M-10 330 Q80 60 190 220 T420 110" fill="none" stroke={LINE} strokeWidth={26} /><Path d="M-10 330 Q80 60 190 220 T420 110" fill="none" stroke="#fff" strokeWidth={14} strokeDasharray="20 14" />{many(6, (i) => <Path key={i} d={`M${30 + i * 68} ${40 + (i % 3) * 18} h46`} stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.7} />)}</>;
    case 'haunted': return <><Circle cx={318} cy={92} r={46} fill="#FFE98A" />{[[70, 80], [150, 130], [240, 60]].map(([x, y]) => <Path key={x} d={`M${x} ${y} q-12 -20 -36 -12 q8 8 4 20 q14 -6 20 6 q6 8 12 10 q6 -2 12 -10 q6 -12 20 -6 q-4 -12 4 -20 q-24 -8 -36 12Z`} fill="#17102B" />)}<Path d="M10 340 V210 L44 170 L78 210 V340Z M322 340 V200 L356 156 L390 200 V340Z" fill="#17102B" /><Rect x={34} y={226} width={20} height={30} fill="#FF8A3D" /><Rect x={346} y={218} width={20} height={30} fill="#FF8A3D" /></>;
    case 'space': return <>{many(26, (i) => <Circle key={i} cx={(i * 83) % 400} cy={(i * 57) % 330} r={i % 4 ? 3 : 6} fill={i % 3 ? '#fff' : '#FFD23F'} />)}<Circle cx={86} cy={110} r={44} fill="#3B9DFF" {...out} /><Path d="M56 90 Q80 70 96 92 Q84 112 62 108Z M94 118 Q118 110 122 130 Q106 148 92 136Z" fill="#3BCEAC" /><Ellipse cx={318} cy={150} rx={62} ry={15} fill="none" stroke="#FF9ACB" strokeWidth={9} /><Circle cx={318} cy={150} r={32} fill="#FF6B6B" {...out} /></>;
    case 'cubicle': return <>{many(3, (i) => <Rect key={i} x={20 + i * 130} y={50} width={100} height={76} rx={6} fill={['#FFE066', '#fff', '#A8F0C6'][i]} {...out} />)}<Path d="M36 104 l20 -18 l18 10 l28 -30" fill="none" {...out} stroke="#FF4B5C" />{many(3, (i) => <Path key={i} d={`M168 ${72 + i * 16} h66`} stroke="#8A93B0" strokeWidth={6} />)}<Path d="M0 210 H400" {...out} /><Rect x={0} y={214} width={400} height={200} fill="#6D86AE" /></>;
    case 'party': return <>{many(9, (i) => <Path key={i} d={`M${i * 46} ${40 + 20 * Math.sin((i / 8) * Math.PI)} h40 l-20 40Z`} fill={['#FFD23F', '#3BCEAC', '#fff', '#8E5BFF'][i % 4]} {...out} strokeWidth={4} />)}{[[66, 190], [330, 170]].map(([x, y]) => <G key={x}><Path d={`M${x - 46} ${y - 30} Q${x} ${y - 58} ${x + 46} ${y - 30} L${x} ${y + 60}Z`} fill="#FFC83D" {...out} /><Circle cx={x - 10} cy={y - 16} r={10} fill="#D7263D" /><Circle cx={x + 14} cy={y - 8} r={9} fill="#D7263D" /><Circle cx={x} cy={y + 20} r={8} fill="#D7263D" /></G>)}</>;
    case 'altar': return <><Path d="M60 420 V170 Q60 40 200 40 Q340 40 340 170 V420" fill="none" stroke="#fff" strokeWidth={34} />{many(13, (i) => { const a = Math.PI * (i / 12); return <Circle key={i} cx={200 - 140 * Math.cos(a)} cy={170 - 130 * Math.sin(a)} r={19} fill={['#FF4D8D', '#fff', '#3BCEAC'][i % 3]} {...out} strokeWidth={4} />; })}</>;
    case 'cake': return <><Path d="M250 330 V250 H390 V330Z M268 250 V180 H372 V250Z M288 180 V124 H352 V180Z" fill="#fff" {...out} />{many(6, (i) => <Circle key={i} cx={262 + i * 23} cy={256} r={10} fill="#FF4D8D" />)}{many(4, (i) => <Circle key={i} cx={284 + i * 24} cy={186} r={9} fill="#FFD23F" />)}<Path d="M320 122 Q292 100 306 86 Q318 80 320 94 Q322 80 334 86 Q348 100 320 122Z" fill="#FF4B5C" {...out} strokeWidth={4} />{[[60, 90, '#FF6B6B'], [120, 60, '#FFD23F'], [90, 160, '#3BCEAC']].map(([x, y, c]) => <G key={String(x)}><Path d={`M${x} ${Number(y) + 30} q10 60 -6 120`} fill="none" stroke={LINE} strokeWidth={4} /><Ellipse cx={Number(x)} cy={Number(y)} rx={27} ry={33} fill={String(c)} {...out} strokeWidth={5} /></G>)}</>;
    case 'disco': return <><Path d="M200 0 V50" {...out} stroke="#fff" /><Circle cx={200} cy={92} r={46} fill="#E6E9FF" {...out} /><Path d="M156 80 H244 M156 104 H244 M180 50 Q170 92 180 134 M220 50 Q230 92 220 134 M200 46 V138" fill="none" stroke="#8E8BC8" strokeWidth={4} />{[['#FF3EA5', 30], ['#3BF4FB', 130], ['#FFD23F', 270], ['#7ED957', 370]].map(([c, x]) => <Path key={x} d={`M200 110 L${Number(x) - 40} 420 H${Number(x) + 40}Z`} fill={String(c)} opacity={0.35} />)}</>;
    default: return null;
  }
}
/** Fills its parent. */
export const Backdrop = memo(function Backdrop({ id }: { id: string }) {
  const [a, b, floor] = TINT[id] ?? TINT.studio;
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 400 560" preserveAspectRatio="xMidYMid slice">
      <Rect width={400} height={560} fill={a} />
      {id !== 'beach' && id !== 'space' && many(7, (i) => <Rect key={i} x={i * 66} y={0} width={33} height={420} fill={b} />)}
      <Props id={id} />
      <Path d="M-20 400 H420 V580 H-20Z" fill={floor} {...out} />
    </Svg>
  );
});

/** Where people stand, as parts of the picture. The first two are in front. */
export const spots = (n: number): [number, number][] => n < 2 ? [[0.5, 0.6]] : n < 3 ? [[0.27, 0.62], [0.73, 0.62]] : n < 4 ? [[0.27, 0.69], [0.73, 0.69], [0.5, 0.35]] : [[0.27, 0.71], [0.73, 0.71], [0.27, 0.34], [0.73, 0.34]];

const PATTERN = { dots: <Circle cx={8} cy={8} r={4} />, stripes: <Path d="M0 0 H7 L0 7Z M16 0 V7 L7 16 H0Z" />, zig: <Path d="M0 4 L4 0 L12 8 L16 4 V10 L12 14 L4 6 L0 10Z" />, hearts: <Path d="M8 13 Q0 7 4 3 Q7 2 8 5 Q9 2 12 3 Q16 7 8 13Z" />, stars: <Path d="M8 1 L10 6 L15 6 L11 9 L13 15 L8 11 L3 15 L5 9 L1 6 L6 6Z" /> };
export function Paper({ frame, w, h }: { frame: Frame; w: number; h: number }) {
  return (
    <Svg style={StyleSheet.absoluteFill} width={w} height={h}>
      {frame.pattern !== 'none' && <Defs><Pattern id={frame.id} width={16} height={16} patternUnits="userSpaceOnUse"><G fill={frame.mark}>{PATTERN[frame.pattern]}</G></Pattern></Defs>}
      <Rect width={w} height={h} rx={8} fill={frame.paper} />{frame.pattern !== 'none' && <Rect width={w} height={h} rx={8} fill={`url(#${frame.id})`} />}
    </Svg>
  );
}
const SAY: Record<string, string[]> = {
  sneeze: ['Bless you.', 'Cover your mouth, please.'], blink: ['Both eyes. We asked for both eyes.', 'So close to awake.'], yawn: ['Are we boring you?', 'Wake up, it is picture day.'],
  scream: ['Nobody saw a spider.', 'Holiday card, no question.'], derp: ['Smart people, allegedly.', 'This one goes on the fridge.'], burp: ['Blame the chili.', 'You can smell this photo.'],
};
export const captionOf = (s: Shot) => s.all && s.caught > 2 ? 'Nobody survived this one.' : ((l) => l[(s.points / 100) % 2 | 0])(SAY[s.faces.find((f) => f.mood)?.mood ?? 'derp']);

export const Photo = memo(function Photo({ faces, place, frame, width, caption }: { faces: Seen[]; place: string; frame: string; width: number; caption?: string }) {
  const f = frameOf(frame), pad = width * 0.055, w = width - pad * 2, h = w * 0.92, all = h + pad + width * 0.17, size = w * (faces.length < 2 ? 0.66 : faces.length < 4 ? 0.52 : 0.46);
  const put = faces.map((x, i) => ({ x, i, at: spots(faces.length)[i] })).sort((a, b) => a.at[1] - b.at[1]);
  return (
    <View style={{ width, height: all }}>
      <Paper frame={f} w={width} h={all} />
      <View style={{ position: 'absolute', left: pad, top: pad, width: w, height: h, overflow: 'hidden', borderRadius: 4, borderWidth: 2, borderColor: LINE }}>
        <Backdrop id={placeOf(place).id} />
        {put.map(({ x, i, at }) => <View key={i} style={{ position: 'absolute', left: at[0] * w - size / 2, top: at[1] * h - size * 0.56 }}><Bust p={personOf(x.who)} look={x.mood ?? 'smile'} size={size} /></View>)}
        {f.tint && <View style={[StyleSheet.absoluteFill, { backgroundColor: f.tint }]} />}
      </View>
      {caption && <View style={{ position: 'absolute', left: pad, right: pad, bottom: pad * 0.6, height: width * 0.12, borderRadius: 4, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Text numberOfLines={1} style={{ fontFamily: 'BowlbyOne_400Regular', color: LINE, fontSize: Math.min(width * 0.055, (w * 1.2) / caption.length) }}>{caption}</Text></View>}
    </View>
  );
});
