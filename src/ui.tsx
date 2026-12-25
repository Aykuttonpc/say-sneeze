import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { LINE } from './Face';
import { NATIVE } from './feel';

export const INK = LINE, SUN = '#FFD23F', CORAL = '#FF6B6B', MINT = '#3BCEAC', GRAPE = '#4B3F72', PINK = '#FF4D8D';
export const font = { fontFamily: 'BowlbyOne_400Regular', color: INK } as const;

export function T({ children, size = 16, color = INK, style, lines = 1 }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle>; lines?: number }) {
  return <Text numberOfLines={lines} adjustsFontSizeToFit={lines === 1} allowFontScaling={false} style={[font, { fontSize: size, lineHeight: size * 1.3, color }, style]}>{children}</Text>;
}
/** A fat button that sinks under the finger. */
export function Btn({ label, onPress, color = CORAL, text = '#fff', size = 20, style, off, children }: { label: string; onPress: () => void; color?: string; text?: string; size?: number; style?: StyleProp<ViewStyle>; off?: boolean; children?: ReactNode }) {
  const y = useRef(new Animated.Value(0)).current;
  const to = (v: number) => Animated.timing(y, { toValue: v, duration: 60, useNativeDriver: NATIVE }).start();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!off }} disabled={off} onPressIn={() => to(5)} onPressOut={() => to(0)} onPress={onPress} style={[{ height: size * 2.6 + 6 }, style, off && { opacity: 0.45 }]}>
      <View style={[s.under]} />
      <Animated.View style={[s.face, { backgroundColor: color, transform: [{ translateY: y }] }]}>{children ?? <T size={size} color={text}>{label}</T>}</Animated.View>
    </Pressable>
  );
}
export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[s.card, style]}>{children}</View>;

export function Pop({ children, wait = 0, tilt = 0, style }: { children: ReactNode; wait?: number; tilt?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.sequence([Animated.delay(wait), Animated.spring(v, { toValue: 1, friction: 6, tension: 120, useNativeDriver: NATIVE })]); a.start(); return () => a.stop(); }, []);
  return <Animated.View style={[style, { opacity: v.interpolate({ inputRange: [0, 0.3], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${tilt * 4}deg`, `${tilt}deg`] }) }] }]}>{children}</Animated.View>;
}
/** Breathes, so the eye finds the one thing to press. */
export function Pulse({ children, style, by = 0.04 }: { children: ReactNode; style?: StyleProp<ViewStyle>; by?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.loop(Animated.sequence([1, 0].map((toValue) => Animated.timing(v, { toValue, duration: 520, easing: Easing.inOut(Easing.quad), useNativeDriver: NATIVE })))); a.start(); return () => a.stop(); }, []);
  return <Animated.View style={[style, { transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + by] }) }] }]}>{children}</Animated.View>;
}
/** Slowly turning rays. */
export function Rays({ size, a, b }: { size: number; a: string; b: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const x = Animated.loop(Animated.timing(v, { toValue: 1, duration: 40000, easing: Easing.linear, useNativeDriver: NATIVE })); x.start(); return () => x.stop(); }, []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: a, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }]}>
      <Animated.View style={{ width: size, height: size, transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Svg width={size} height={size} viewBox="-100 -100 200 200"><G fill={b}>{Array.from({ length: 12 }, (_, i) => { const p = (k: number) => `${142 * Math.cos((k * Math.PI) / 12)} ${142 * Math.sin((k * Math.PI) / 12)}`; return <Path key={i} d={`M0 0 L${p(i * 2)} L${p(i * 2 + 1)}Z`} />; })}</G></Svg>
      </Animated.View>
    </View>
  );
}
/** Counts up instead of jumping to the result. */
export function Bits({ n = 24 }: { n?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { const a = Animated.timing(v, { toValue: 1, duration: 1500, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }); a.start(); return () => a.stop(); }, []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 3) * 0.2, far = 110 + ((i * 53) % 110), x = Math.cos(a) * far, y = Math.sin(a) * far;
        return <Animated.View key={i} style={{ position: 'absolute', width: i % 2 ? 12 : 9, height: i % 2 ? 7 : 14, borderRadius: i % 3 ? 2 : 6, backgroundColor: [SUN, CORAL, MINT, PINK, '#fff', '#8E5BFF'][i % 6],
          opacity: v.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, x] }) }, { translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, y, y + 120] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${360 + i * 40}deg`] }) }] }} />;
      })}
    </View>
  );
}

export const Coin = ({ size = 20 }: { size?: number }) => <Svg width={size} height={size} viewBox="0 0 40 40"><Circle cx={20} cy={20} r={17} fill="#FFC21A" stroke={INK} strokeWidth={4} /><Path d="M20 10 l3 7 l7 .6 l-5.4 4.8 l1.8 7.2 l-6.4 -4 l-6.4 4 l1.8 -7.2 l-5.4 -4.8 l7 -.6Z" fill="#fff" /></Svg>;
export const Film = ({ size = 18, used, bad }: { size?: number; used: boolean; bad?: boolean }) => <Svg width={size} height={size * 1.2} viewBox="0 0 30 36"><Rect x={2} y={2} width={26} height={32} rx={4} fill={used ? (bad ? '#8E88A8' : SUN) : '#fff'} stroke={INK} strokeWidth={4} /><Rect x={7} y={7} width={16} height={15} fill={used ? (bad ? '#5B5577' : CORAL) : '#CFCBE2'} /></Svg>;
export const Strike = ({ size = 22, on }: { size?: number; on: boolean }) => <Svg width={size} height={size} viewBox="0 0 40 40"><Circle cx={20} cy={20} r={17} fill={on ? '#FF4B5C' : '#FFFFFF66'} stroke={INK} strokeWidth={4} /><Path d="M12 12 L28 28 M28 12 L12 28" stroke={on ? '#fff' : '#1F1A3855'} strokeWidth={5} strokeLinecap="round" /></Svg>;
export const Speaker = ({ on }: { on: boolean }) => <Svg width={24} height={24} viewBox="0 0 40 40"><Path d="M6 15 H13 L23 7 V33 L13 25 H6Z" fill={INK} />{on ? <Path d="M28 14 Q33 20 28 26 M32 9 Q40 20 32 31" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" /> : <Path d="M28 15 L37 25 M37 15 L28 25" stroke="#FF4B5C" strokeWidth={5} strokeLinecap="round" />}</Svg>;
export const Cross = () => <Svg width={18} height={18} viewBox="0 0 40 40"><Path d="M8 8 L32 32 M32 8 L8 32" stroke={INK} strokeWidth={9} strokeLinecap="round" /></Svg>;
export const Tick = ({ size = 20, color = MINT }: { size?: number; color?: string }) => <Svg width={size} height={size} viewBox="0 0 40 40"><Circle cx={20} cy={20} r={17} fill={color} stroke={INK} strokeWidth={4} /><Path d="M12 21 L18 27 L29 14" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
export const Lock = ({ size = 20 }: { size?: number }) => <Svg width={size} height={size} viewBox="0 0 40 40"><Path d="M12 18 V12 Q12 5 20 5 Q28 5 28 12 V18" fill="none" stroke={INK} strokeWidth={5} /><Rect x={7} y={17} width={26} height={19} rx={5} fill={SUN} stroke={INK} strokeWidth={4} /></Svg>;
export const Icon = ({ is, size = 30 }: { is: 'album' | 'places' | 'frames' | 'shop' | 'badges'; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 40 40"><G stroke={INK} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
    {is === 'album' ? <><Rect x={6} y={5} width={28} height={30} rx={4} fill={CORAL} /><Circle cx={20} cy={18} r={8} fill="#FFD3B0" /><Path d="M12 30 H28" /></>
      : is === 'places' ? <><Path d="M20 36 Q7 22 7 15 A13 13 0 0 1 33 15 Q33 22 20 36Z" fill={MINT} /><Circle cx={20} cy={15} r={5} fill="#fff" /></>
      : is === 'frames' ? <><Rect x={4} y={7} width={32} height={26} rx={3} fill={SUN} /><Rect x={11} y={13} width={18} height={14} fill="#fff" /></>
      : is === 'badges' ? <><Path d="M10 4 L18 22 M30 4 L22 22" stroke={PINK} strokeWidth={8} /><Circle cx={20} cy={25} r={11} fill={SUN} /><Path d="M20 19 l1.9 4 l4.3 .5 l-3.2 2.9 l.9 4.3 l-3.9 -2.2 l-3.9 2.2 l.9 -4.3 l-3.2 -2.9 l4.3 -.5Z" fill="#fff" strokeWidth={1.5} /></>
      : <><Path d="M7 14 H33 L31 35 H9Z" fill={PINK} /><Path d="M14 18 V11 Q14 5 20 5 Q26 5 26 11 V18" fill="none" /></>}
  </G></Svg>
);
const s = StyleSheet.create({
  under: { ...StyleSheet.absoluteFill, top: 6, backgroundColor: INK, borderRadius: 18 },
  face: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 6, borderRadius: 18, borderWidth: 3, borderColor: INK, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  card: { backgroundColor: '#fff', borderRadius: 18, borderWidth: 3, borderColor: INK },
});
