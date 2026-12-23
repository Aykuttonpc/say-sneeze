import { memo, type ReactNode } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Mood, Person } from './people';

export const LINE = '#1F1A38';
const W = 7, RED = '#FF4B5C', TONGUE = '#FF7FA0', MOUTH = '#6B1230';
const line = { stroke: LINE, strokeWidth: W, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
export type Look = Mood | 'tell' | 'smile';

const Eye = ({ x, y = 100, r = 17, px = 0, py = 0, p = 7 }: { x: number; y?: number; r?: number; px?: number; py?: number; p?: number }) => <>
  <Circle cx={x} cy={y} r={r} fill="#fff" {...line} strokeWidth={5} /><Circle cx={x + px} cy={y + py} r={p} fill={LINE} />{p > 5 && <Circle cx={x + px + 2} cy={y + py - 2} r={2} fill="#fff" />}</>;
const Stroke = ({ d, w = W, c = LINE }: { d: string; w?: number; c?: string }) => <Path d={d} fill="none" {...line} stroke={c} strokeWidth={w} />;
const Teeth = ({ x, y, w, n, h = 12 }: { x: number; y: number; w: number; n: number; h?: number }) => <>{Array.from({ length: n }, (_, i) => <Rect key={i} x={x + (i * w) / n + 1} y={y} width={w / n - 2} height={i % 3 === 1 ? h + 4 : h} rx={3} fill="#fff" />)}</>;

/** Every mood has its own outline, so it can be told apart in a tenth of a second and without colour. */
function Mug({ look, p }: { look: Look; p: Person }) {
  const dog = p.extra === 'dog', brow = p.hair === 'bun' || p.hair === 'bald' ? '#8A7A9A' : p.id === 'zoe' ? '#8C1D55' : p.tone;
  const brows = (a: string, b: string) => <><Stroke d={a} c={brow} w={8} /><Stroke d={b} c={brow} w={8} /></>;
  const nose = (red = false) => dog ? <Ellipse cx={100} cy={122} rx={14} ry={10} fill={LINE} /> : red ? <Circle cx={100} cy={122} r={15} fill={RED} {...line} strokeWidth={5} /> : <Path d="M94 110 Q86 126 100 128 Q112 127 107 114" fill="none" {...line} strokeWidth={5} />;
  switch (look) {
    case 'smile': return <>
      {brows('M62 78 Q74 70 86 77', 'M114 77 Q126 70 138 78')}<Eye x={75} /><Eye x={125} />{nose()}
      <Path d="M66 139 Q100 146 134 139 Q130 171 100 171 Q70 171 66 139Z" fill="#fff" {...line} /><Stroke d="M100 144 V170 M83 143 V166 M117 143 V166" w={2} />
      <Circle cx={57} cy={134} r={9} fill={RED} opacity={0.35} /><Circle cx={143} cy={134} r={9} fill={RED} opacity={0.35} /></>;
    case 'tell': return <>
      {brows('M60 66 Q74 58 88 72', 'M112 72 Q126 58 140 66')}<Eye x={75} py={-8} /><Eye x={125} py={-8} />{nose()}
      <Path d="M58 100 A17 17 0 0 1 92 100Z" transform="rotate(180 75 100)" fill={p.skin} {...line} strokeWidth={5} /><Path d="M108 100 A17 17 0 0 1 142 100Z" transform="rotate(180 125 100)" fill={p.skin} {...line} strokeWidth={5} />
      <Path d="M80 154 Q90 144 100 154 T120 154" fill="none" {...line} /></>;
    case 'sneeze': return <>
      {brows('M58 74 L90 90', 'M142 74 L110 90')}<Stroke d="M58 92 L88 102 L58 112 M142 92 L112 102 L142 112" />{nose(true)}
      <Path d="M58 146 Q100 126 142 146 Q152 190 100 194 Q48 190 58 146Z" fill={MOUTH} {...line} /><Teeth x={68} y={143} w={64} n={5} /><Path d="M72 182 Q100 162 128 182 Q100 196 72 182Z" fill={TONGUE} />
      {[[36, 170, 8], [22, 190, 6], [166, 168, 8], [180, 192, 6], [60, 208, 6], [100, 214, 8], [140, 208, 6], [14, 160, 5], [188, 156, 5]].map(([x, y, r], i) => <Circle key={i} cx={x} cy={y} r={r} fill="#8FE3FF" stroke={LINE} strokeWidth={3} />)}</>;
    case 'blink': return <>
      {brows('M58 82 Q74 84 88 78', 'M112 60 Q126 50 142 62')}
      <Eye x={75} p={0} /><Path d="M56 97 A19 19 0 0 1 94 97Z" fill={p.skin} {...line} strokeWidth={5} /><Eye x={125} r={20} py={-15} p={6} /><Path d="M104 96 A21 21 0 0 1 146 96 L146 90 L104 90Z" fill={p.skin} {...line} strokeWidth={5} />{nose()}
      <Path d="M70 152 Q84 138 100 150 Q118 160 136 140 Q134 166 112 168 Q82 172 70 152Z" fill={MOUTH} {...line} /><Teeth x={106} y={148} w={18} n={2} h={8} /></>;
    case 'yawn': return <>
      {brows('M58 70 Q74 56 90 68', 'M110 68 Q126 56 142 70')}<Stroke d="M58 94 Q74 108 90 94 M110 94 Q126 108 142 94" />
      <Path d="M94 106 Q100 114 106 106" fill="none" {...line} strokeWidth={5} />
      <Ellipse cx={100} cy={156} rx={33} ry={42} fill={MOUTH} {...line} /><Teeth x={80} y={118} w={40} n={3} h={9} /><Ellipse cx={100} cy={182} rx={21} ry={13} fill={TONGUE} /><Path d="M96 138 Q100 156 104 138Z" fill={RED} />
      <Path d="M150 100 Q162 118 150 122 Q140 118 150 100Z" fill="#8FE3FF" stroke={LINE} strokeWidth={3} /></>;
    case 'scream': return <>
      {brows('M52 58 Q70 42 88 54', 'M112 54 Q130 42 148 58')}<Eye x={71} y={94} r={26} p={4} /><Eye x={129} y={94} r={26} p={4} />
      <Path d="M58 142 Q72 130 86 140 T114 140 T142 142 Q150 164 140 186 Q100 204 60 186 Q50 164 58 142Z" fill={MOUTH} {...line} /><Teeth x={68} y={144} w={64} n={6} h={10} /><Path d="M74 184 Q100 164 126 184 Q100 196 74 184Z" fill={TONGUE} />
      <Stroke d="M20 60 L6 50 M16 88 L0 88 M180 60 L194 50 M184 88 L200 88" w={6} /></>;
    case 'derp': return <>
      {brows('M52 82 Q66 74 82 82', 'M112 58 Q128 48 144 62')}<Eye x={72} y={104} r={15} px={8} py={2} p={6} /><Eye x={126} y={94} r={25} px={-15} py={6} p={8} />{nose()}
      <Path d="M62 146 Q100 168 140 142" fill="none" {...line} /><Path d="M104 156 Q106 204 126 202 Q148 198 134 148 Z" fill={TONGUE} {...line} strokeWidth={5} /><Stroke d="M119 160 L124 186" w={3} /><Rect x={84} y={155} width={13} height={14} rx={3} fill="#fff" {...line} strokeWidth={4} />
      <Path d="M66 152 Q60 172 66 178 Q74 172 66 152Z" fill="#8FE3FF" stroke={LINE} strokeWidth={3} /></>;
    case 'burp': return <>
      {brows('M58 72 Q74 78 88 86', 'M112 86 Q126 78 142 72')}<Eye x={75} px={8} py={4} /><Eye x={125} px={8} py={4} />{nose()}
      <Circle cx={54} cy={150} r={25} fill="#B6D96B" {...line} strokeWidth={5} /><Circle cx={146} cy={150} r={25} fill="#B6D96B" {...line} strokeWidth={5} /><Ellipse cx={100} cy={154} rx={17} ry={14} fill={MOUTH} {...line} />
      <G fill="#A7E35B" stroke={LINE} strokeWidth={5}><Path d="M120 178 Q112 160 134 164 Q144 146 160 162 Q182 158 180 178 Q196 194 172 200 Q160 214 146 202 Q124 206 120 178Z" /></G><Stroke d="M142 180 Q150 172 158 180 T174 180" w={4} /></>;
  }
}

function Back({ p }: { p: Person }) {
  const f = { fill: p.tone, ...line };
  switch (p.hair) {
    case 'bun': return <><Circle cx={100} cy={26} r={25} {...f} /><Path d="M34 112 Q28 36 100 34 Q172 36 166 112Z" {...f} /></>;
    case 'bob': return <Path d="M26 168 Q18 34 100 30 Q182 34 174 168 Q150 180 142 160 L58 160 Q50 180 26 168Z" {...f} />;
    case 'power': return <Path d="M22 150 Q0 110 22 78 Q28 22 100 22 Q172 22 178 78 Q200 110 178 150 Q160 168 148 150 L52 150 Q40 168 22 150Z" {...f} />;
    case 'flat': return <Path d="M30 206 L30 90 Q30 32 100 32 Q170 32 170 90 L170 206 L134 206 L134 150 L66 150 L66 206Z" {...f} />;
    case 'pony': return <><Path d="M150 46 Q206 28 192 96 Q198 128 176 140 Q178 92 148 74Z" {...f} /><Path d="M50 46 Q-6 28 8 96 Q2 128 24 140 Q22 92 52 74Z" {...f} /></>;
    case 'ears': return <><Path d="M52 58 Q2 40 8 116 Q12 154 38 144 Q50 120 54 90Z" {...f} /><Path d="M148 58 Q198 40 192 116 Q188 154 162 144 Q150 120 146 90Z" {...f} /></>;
    case 'veil': return <Path d="M16 236 Q-4 30 100 18 Q204 30 184 236Z" fill="#FFFFFF" fillOpacity={0.85} {...line} />;
    case 'hat': return <Path d="M34 150 Q26 40 100 40 Q174 40 166 150 Q152 166 146 146 L54 146 Q48 166 34 150Z" {...f} />;
    case 'flowers': return <><Circle cx={36} cy={86} r={26} {...f} /><Circle cx={164} cy={86} r={26} {...f} /></>;
    default: return null;
  }
}
function Front({ p }: { p: Person }) {
  const f = { fill: p.tone, ...line };
  switch (p.hair) {
    case 'bun': return <Path d="M44 80 Q46 44 100 42 Q154 44 156 80 Q132 58 100 62 Q68 58 44 80Z" {...f} />;
    case 'bald': return <><Path d="M38 122 Q26 104 38 84 Q46 88 46 112Z" {...f} /><Path d="M162 122 Q174 104 162 84 Q154 88 154 112Z" {...f} /><Stroke d="M92 42 Q86 22 104 24 M108 42 Q112 28 124 30" c={p.tone} w={5} /></>;
    case 'bob': return <Path d="M42 92 Q46 40 104 40 Q156 42 158 92 Q138 82 126 58 Q96 88 42 92Z" {...f} />;
    case 'comb': return <Path d="M40 86 Q36 34 92 36 Q150 24 160 84 Q150 62 128 62 Q84 70 60 58 Q48 66 40 86Z" {...f} />;
    case 'pony': return <Path d="M42 90 Q42 40 100 38 Q158 40 158 90 L142 70 L128 84 L112 66 L98 84 L82 66 L68 84 L56 70Z" {...f} />;
    case 'curl': return <Path d="M88 44 Q70 14 100 12 Q128 14 116 34 Q108 40 104 30" fill="none" stroke={p.tone} strokeWidth={12} strokeLinecap="round" />;
    case 'cap': return <><Path d="M40 74 Q42 22 100 22 Q158 22 160 74Z" {...f} /><Path d="M96 70 Q160 60 194 80 Q186 92 156 88 L96 86Z" fill="#B53A20" {...line} /><Circle cx={100} cy={24} r={6} fill={p.trim} {...line} strokeWidth={4} /><Rect x={76} y={40} width={34} height={22} rx={5} fill={p.trim} {...line} strokeWidth={4} /></>;
    case 'ears': return <Path d="M100 44 Q126 46 134 74 Q132 100 118 92 Q110 60 100 44Z" fill={p.tone} />;
    case 'power': return <Path d="M40 86 Q48 38 110 38 Q160 44 160 88 Q140 66 104 70 Q66 66 40 86Z" {...f} />;
    case 'mop': return <Path d="M32 100 Q26 24 100 24 Q174 24 168 100 L152 84 L140 100 L124 82 L108 102 L92 82 L76 100 L60 84 L48 102Z" {...f} />;
    case 'headset': return <><Path d="M42 84 Q44 40 100 40 Q156 40 158 84 Q150 66 128 62 L72 62 Q50 66 42 84Z" {...f} /><Stroke d="M34 104 Q24 24 100 24 Q176 24 166 104" c={p.trim} w={9} /><Rect x={22} y={92} width={22} height={34} rx={9} fill={p.trim} {...line} /><Rect x={156} y={92} width={22} height={34} rx={9} fill={p.trim} {...line} /></>;
    case 'flat': return <Path d="M42 92 L42 72 Q46 38 100 38 Q154 38 158 72 L158 92 L148 80 L52 80Z" {...f} />;
    case 'veil': return <><Path d="M44 88 Q46 42 100 42 Q154 42 156 88 Q130 60 100 70 Q70 60 44 88Z" {...f} />{[64, 82, 100, 118, 136].map((x, i) => <Circle key={x} cx={x} cy={42 - 6 * Math.sin((i / 4) * Math.PI)} r={9} fill={p.trim} {...line} strokeWidth={4} />)}</>;
    case 'slick': return <Path d="M40 92 Q36 34 100 34 Q164 34 160 92 Q152 64 130 58 Q96 50 70 60 Q46 66 40 92Z" {...f} />;
    case 'spikes': return <Path d="M40 88 L32 50 L56 56 L62 22 L84 44 L102 12 L118 42 L142 22 L144 54 L170 50 L160 88 Q132 66 100 68 Q68 66 40 88Z" {...f} />;
    case 'flowers': return <><Path d="M42 90 Q42 40 100 38 Q158 40 158 90 Q130 62 100 66 Q70 62 42 90Z" {...f} />{[50, 75, 100, 125, 150].map((x, i) => <Circle key={x} cx={x} cy={56 - 16 * Math.sin((i / 4) * Math.PI)} r={11} fill={['#FFD23F', '#FFFFFF', '#FF6B6B', '#FFFFFF', '#3BCEAC'][i]} {...line} strokeWidth={4} />)}</>;
    case 'beanie': return <><Path d="M38 80 Q36 18 100 18 Q164 18 162 80Z" {...f} /><Rect x={32} y={64} width={136} height={24} rx={11} fill={p.trim} {...line} /></>;
    case 'hat': return <><Ellipse cx={100} cy={62} rx={96} ry={18} fill={p.trim} {...line} /><Path d="M56 60 Q54 14 100 14 Q146 14 144 60Z" fill={p.trim} {...line} /><Path d="M54 48 H146 V62 H54Z" fill={p.tone} {...line} strokeWidth={5} /><Path d="M130 48 Q150 4 172 16 Q170 44 136 54Z" fill="#FFD23F" {...line} strokeWidth={5} /></>;
  }
}
function Extra({ p, look }: { p: Person; look: Look }) {
  const wide = look === 'scream' ? 27 : 23, open = look === 'sneeze' || look === 'scream' || look === 'yawn';
  switch (p.extra) {
    case 'glasses': return <><Circle cx={74} cy={99} r={wide} fill="#BDF3FF" fillOpacity={0.25} {...line} stroke="#E5174D" /><Circle cx={126} cy={99} r={wide} fill="#BDF3FF" fillOpacity={0.25} {...line} stroke="#E5174D" /></>;
    case 'mustache': return <Path d={open ? 'M100 122 Q74 104 46 126 Q34 124 34 112 Q32 142 66 138 Q88 138 100 128 Q112 138 134 138 Q168 142 166 112 Q166 124 154 126 Q126 104 100 122Z' : 'M100 128 Q78 114 54 134 Q42 136 40 122 Q36 152 68 148 Q90 148 100 138 Q110 148 132 148 Q164 152 160 122 Q158 136 146 134 Q122 114 100 128Z'} fill={p.tone} {...line} strokeWidth={5} />;
    case 'freckles': return <>{[[56, 124], [64, 131], [72, 124], [128, 124], [136, 131], [144, 124]].map(([x, y]) => <Circle key={x} cx={x} cy={y} r={3} fill="#A8552A" />)}</>;
    case 'pacifier': return look === 'smile' ? <><Circle cx={100} cy={172} r={12} fill="none" stroke="#FF4D8D" strokeWidth={8} /><Rect x={74} y={142} width={52} height={24} rx={12} fill="#FF4D8D" {...line} strokeWidth={5} /></> : null;
    default: return null;
  }
}
function Beard({ p }: { p: Person }) {
  return p.extra !== 'beard' ? null : <Path d="M38 112 Q40 132 58 132 Q100 124 142 132 Q160 132 162 112 Q170 200 100 208 Q30 200 38 112Z" fill={p.hair === 'cap' ? '#F4F1FF' : p.hair === 'beanie' ? '#C9622B' : p.tone} {...line} />;
}
function Body({ p }: { p: Person }) {
  const f = { fill: p.shirt, ...line };
  return <><Path d="M8 262 Q10 204 66 198 L134 198 Q190 204 192 262Z" {...f} /><Path d="M76 180 H124 V204 Q100 222 76 204Z" fill={p.skin} {...line} />
    {p.extra === 'tie' && <Path d="M100 212 L88 222 L94 262 L106 262 L112 222Z" fill={p.trim} {...line} strokeWidth={5} />}
    {p.extra === 'bow' && <Path d="M100 218 L70 204 V236 L100 222 L130 236 V204Z" fill={p.trim} {...line} strokeWidth={5} />}
    {p.extra === 'pearls' && [70, 84, 100, 116, 130].map((x, i) => <Circle key={x} cx={x} cy={210 + 13 * Math.sin((i / 4) * Math.PI)} r={8} fill={p.shirt === '#FFFFFF' ? p.trim : '#FFFFFF'} {...line} strokeWidth={4} />)}
    {p.extra === 'dog' && <><Rect x={62} y={196} width={76} height={16} rx={8} fill={p.shirt} {...line} strokeWidth={5} /><Circle cx={100} cy={222} r={12} fill={p.trim} {...line} strokeWidth={5} /></>}
    {!['tie', 'bow', 'pearls', 'dog'].includes(p.extra ?? '') && <Path d="M40 238 H160" stroke={p.trim} strokeWidth={12} strokeLinecap="round" />}</>;
}

/** Head and shoulders in a 200 by 260 box. `gone` leaves only the outline, for album faces still to catch. */
export const Bust = memo(function Bust({ p, look, size, gone, body = true }: { p: Person; look: Look; size: number; gone?: boolean; body?: boolean }) {
  const w = p.wide ?? 1, wrap = (c: ReactNode) => <G transform={`translate(${100 - 100 * w} 0) scale(${w} 1)`}>{c}</G>;
  const tall = look === 'yawn' || look === 'scream' || look === 'sneeze' ? 14 : 0;
  const q = gone ? { ...p, skin: '#3A3360', tone: '#3A3360', shirt: '#3A3360', trim: '#3A3360' } : p;
  return (
    <Svg width={size} height={(size * (body ? 260 : 222)) / 200} viewBox={body ? '0 0 200 260' : '0 0 200 222'}>
      {wrap(<><Back p={q} />{body && <Body p={q} />}
        {p.hair !== 'ears' && <><Circle cx={38} cy={114} r={13} fill={q.skin} {...line} /><Circle cx={162} cy={114} r={13} fill={q.skin} {...line} /></>}
        <Path d={`M40 92 Q40 40 100 40 Q160 40 160 92 L162 ${140 + tall} Q160 ${198 + tall} 100 ${198 + tall} Q40 ${198 + tall} 38 ${140 + tall}Z`} fill={q.skin} {...line} />
        {p.extra === 'dog' && !gone && <Ellipse cx={100} cy={148} rx={46} ry={38} fill="#FFF1DC" />}
        <Beard p={q} />{!gone && <Mug look={look} p={p} />}<Front p={q} />{!gone && <Extra p={p} look={look} />}</>)}
    </Svg>
  );
});
