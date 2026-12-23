import { memo, useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Bust, type Look } from './Face';
import { buzz, NATIVE } from './feel';
import { personOf } from './people';
import { facesAt, FILM, keyOf, LENGTH, nextChain, spend, shoot, STRIKES, timing, type Round, type Seen, type Shot } from './round';
import { Backdrop, Photo, spots } from './Scene';
import { play, playStep } from './sound';
import { Bits, CORAL, Cross, Film, INK, MINT, Pulse, Strike, SUN, T } from './ui';

const REST = 0.62, HOLD_AT = 1.95;
const run = (v: Animated.Value, toValue: number, duration: number, easing = Easing.out(Easing.quad)) => Animated.timing(v, { toValue, duration, easing, useNativeDriver: NATIVE });

/** One person. Moves and jolts are native, so only a change of face draws anything again. */
const Sit = memo(function Sit({ who, look, x, y, size, base, i }: { who: string; look: Look; x: number; y: number; size: number; base: number; i: number }) {
  const at = useRef({ x: new Animated.Value(x), y: new Animated.Value(y + base * 1.6), k: new Animated.Value(size / base), jolt: new Animated.Value(0), sway: new Animated.Value(0) }).current;
  useEffect(() => {
    Animated.parallel(([[at.x, x], [at.y, y], [at.k, size / base]] as const).map(([v, toValue]) => Animated.spring(v, { toValue, friction: 7, tension: 70, useNativeDriver: NATIVE }))).start();
  }, [x, y, size]);
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([1, 0].map((v) => run(at.sway, v, 640 + i * 90, Easing.inOut(Easing.quad)))));
    a.start();
    return () => a.stop();
  }, []);
  useEffect(() => {
    if (look === 'smile') { run(at.jolt, 0, 120).start(); return; }
    at.jolt.setValue(look === 'tell' ? 0 : 0.2);
    if (look === 'tell') run(at.jolt, -0.5, 260).start(); else Animated.spring(at.jolt, { toValue: 1, friction: 4, tension: 260, useNativeDriver: NATIVE }).start();
  }, [look]);
  const lean = { sneeze: 13, blink: -5, yawn: -9, scream: 0, derp: 16, burp: -7, tell: -6, smile: 0 }[look];
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: -base / 2, top: -base * 0.56, transform: [{ translateX: at.x }, { translateY: Animated.add(at.y, at.sway.interpolate({ inputRange: [0, 1], outputRange: [0, 5] })) }, { scale: Animated.multiply(at.k, at.jolt.interpolate({ inputRange: [-0.5, 0, 1], outputRange: [0.93, 1, 1.13] })) }, { rotate: at.jolt.interpolate({ inputRange: [-0.5, 0, 1], outputRange: ['-4deg', '0deg', `${lean}deg`] }) }] }}>
      <Bust p={personOf(who)} look={look} size={base} />
    </Animated.View>
  );
});

type Live = { t: number; freeze: number; shots: Shot[]; chain: number; bad: number; over: boolean; lesson: boolean; key: string; left: number; before: Seen[] };
export type Ended = { shots: Shot[]; near: string | null; fired: boolean };

export function Play({ round, lesson, place, frame, width, height, top, bottom, best, onEnd, onQuit, hook }: { round: Round; lesson: boolean; place: string; frame: string; width: number; height: number; top: number; bottom: number; best: number; onEnd: (e: Ended) => void; onQuit: () => void; hook?: (h: object | null) => void }) {
  const g = useRef<Live>({ t: 0, freeze: 0, shots: [], chain: 0, bad: 0, over: false, lesson, key: '', left: LENGTH, before: [] }).current;
  const [faces, setFaces] = useState<Seen[]>([]), [left, setLeft] = useState(LENGTH), [shots, setShots] = useState<Shot[]>([]), [last, setLast] = useState<Shot | null>(null), [end, setEnd] = useState<'fired' | 'wrap' | null>(null), [wait, setWait] = useState(false);
  const flash = useRef(new Animated.Value(0)).current, drop = useRef(new Animated.Value(0)).current, shake = useRef(new Animated.Value(0)).current;
  const done = useRef(onEnd); done.current = onEnd;

  const finish = (why: 'fired' | 'wrap') => {
    if (g.over) return;
    g.over = true;
    setEnd(why);
    play(why === 'fired' ? 'fired' : 'frame');
  };
  useEffect(() => {
    if (!end) return;
    const near = g.shots.filter((s) => s.off !== null).sort((a, b) => Math.abs(a.off!) - Math.abs(b.off!))[0];
    const id = setTimeout(() => done.current({ shots: g.shots, near: near ? timing(near.off!) : null, fired: end === 'fired' }), end === 'fired' ? 1500 : 1000);
    return () => clearTimeout(id);
  }, [end]);

  useEffect(() => {
    let id = 0, was = performance.now(), here = AppState.currentState !== 'background';
    const sub = AppState.addEventListener('change', (s) => { here = s === 'active'; was = performance.now(); });
    const step = (now: number) => {
      id = requestAnimationFrame(step);
      const dt = Math.min(0.05, (now - was) / 1000);
      was = now;
      if (!here || g.over) return;
      if (g.freeze > 0) { g.freeze -= dt; if (g.freeze <= 0) { if (g.shots.length >= FILM || g.bad >= STRIKES) finish(g.bad >= STRIKES ? 'fired' : 'wrap'); } return; }
      g.t += dt;
      // The first bad face ever waits for the first tap, so nobody can miss what the game is about.
      if (g.lesson && g.t >= HOLD_AT) { g.t = HOLD_AT; setWait(true); }
      if (g.t >= LENGTH) { finish('wrap'); return; }
      const seen = facesAt(round, g.t), key = keyOf(seen), sec = Math.ceil(LENGTH - g.t);
      if (sec !== g.left) { g.left = sec; setLeft(sec); }
      if (key === g.key) return;
      const fresh = seen.find((f, i) => f.mood && !g.before[i]?.mood);
      if (seen.length > g.before.length && g.before.length) play('join', 0.5);
      if (fresh?.mood) play(fresh.mood, 0.45);
      g.key = key; g.before = seen;
      setFaces(seen);
    };
    id = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(id); sub.remove(); };
  }, []);

  const tap = () => {
    if (g.over || g.freeze > 0 || (g.lesson && g.t < HOLD_AT)) return;
    const shot = shoot(round, g.t, g.chain);
    spend(round, g.t);
    g.lesson = false; setWait(false);
    g.chain = nextChain(g.chain, shot);
    g.shots = [...g.shots, shot];
    if (!shot.caught) g.bad += 1;
    g.freeze = shot.all ? REST + 0.25 : REST;
    setShots(g.shots); setLast(shot);
    play('shutter');
    if (shot.all) { play('all'); buzz('good'); } else if (shot.caught) { playStep(Math.min(5, shot.caught - 1 + g.chain)); buzz('heavy'); } else { play('nice', 0.8); buzz('bad'); }
    flash.setValue(0.95); run(flash, 0, 260).start();
    drop.setValue(0);
    Animated.sequence([Animated.spring(drop, { toValue: 1, friction: 7, tension: 150, useNativeDriver: NATIVE }), Animated.delay(shot.all ? 330 : 120), run(drop, 2, 190, Easing.in(Easing.quad))]).start();
    if (shot.all || !shot.caught) { shake.setValue(1); run(shake, 0, 230).start(); }
  };
  useEffect(() => { hook?.({ g, tap, round }); return () => hook?.(null); }, []);

  const hud = top + 62, foot = bottom + 74, h = height - hud - foot, spot = spots(faces.length), base = width * 0.62, size = faces.length < 2 ? base : faces.length < 3 ? width * 0.52 : Math.min(width * 0.47, h * 0.38);
  const score = shots.reduce((n, s) => n + s.points, 0), record = best > 0 && score > best;
  const order = faces.map((f, i) => ({ f, i })).sort((a, b) => spot[a.i][1] - spot[b.i][1]);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Take the photo" onPressIn={tap} style={{ width, height, overflow: 'hidden' }}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: shake.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 6, -7, 8, 0] }) }] }]}>
        <Backdrop id={place} />
        <View style={{ position: 'absolute', left: 0, right: 0, top: hud, height: h }}>
          {order.map(({ f, i }) => <Sit key={f.who} i={i} who={f.who} look={f.mood ?? (f.tell ? 'tell' : 'smile')} x={spot[i][0] * width} y={spot[i][1] * h} size={size} base={base} />)}
          <Corners w={width} h={h} />
        </View>
      </Animated.View>

      <View pointerEvents="box-none" style={[s.hud, { top: top + 8 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Quit" hitSlop={10} onPress={onQuit} style={s.round}><Cross /></Pressable>
        <View style={[s.score, record && { backgroundColor: SUN }]}><T size={24}>{score.toLocaleString('en-US')}</T>{best > 0 && <T size={10} style={{ marginTop: -5 }}>{record ? 'NEW BEST' : `BEST ${best.toLocaleString('en-US')}`}</T>}</View>
        <View style={[s.round, left <= 5 && { backgroundColor: CORAL }]}><T size={17} color={left <= 5 ? '#fff' : INK}>{left}</T></View>
      </View>
      <View pointerEvents="none" style={[s.foot, { bottom: bottom + 12 }]}>
        <View style={s.strip}>{Array.from({ length: FILM }, (_, i) => <Film key={i} used={i < shots.length} bad={!!shots[i] && !shots[i].caught} />)}</View>
        <View style={s.strip}>{Array.from({ length: STRIKES }, (_, i) => <Strike key={i} on={i < g.bad} />)}</View>
      </View>

      {wait && <Pulse by={0.12} style={[s.mid, { bottom: foot + 16 }]}><View style={s.tap}><T size={38} color="#fff">TAP!</T></View></Pulse>}
      {last && !end && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.center, { opacity: drop.interpolate({ inputRange: [0, 0.2, 1, 2], outputRange: [0, 1, 1, 0], extrapolate: 'clamp' }), transform: [{ translateY: drop.interpolate({ inputRange: [0, 1, 2], outputRange: [-height * 0.4, 0, height * 0.5], extrapolateRight: 'extend' }) }, { rotate: drop.interpolate({ inputRange: [0, 1, 2], outputRange: ['-16deg', shots.length % 2 ? '-4deg' : '4deg', '14deg'] }) }] }]}>
          <Photo faces={last.faces} place={place} frame={frame} width={width * 0.62} />
          <View style={[s.stamp, { backgroundColor: last.all ? SUN : last.caught ? MINT : '#fff' }]}>
            <T size={last.caught ? 30 : 20}>{last.caught ? `+${last.points}` : 'Nice photo. Ugh.'}</T>
            {last.caught > 1 && <T size={13} style={{ marginTop: -4 }}>{last.all ? 'TOTAL DISASTER' : `${last.caught} AT ONCE`}</T>}
          </View>
        </Animated.View>
      )}
      {last?.all && !end && <Bits key={shots.length} n={24} />}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#fff', opacity: flash }]} />
      {end && <View pointerEvents="none" style={[StyleSheet.absoluteFill, s.center, { backgroundColor: 'rgba(31,26,56,0.55)' }]}><Pulse><View style={[s.end, { backgroundColor: end === 'fired' ? CORAL : SUN }]}><T size={34} color={end === 'fired' ? '#fff' : INK}>{end === 'fired' ? "YOU'RE FIRED" : "THAT'S A WRAP"}</T>{end === 'fired' && <T size={14} color="#fff">3 nice photos. Unforgivable.</T>}</View></Pulse></View>}
    </Pressable>
  );
}
const Corners = ({ w, h }: { w: number; h: number }) => <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width={w} height={h}><Path d={`M12 44 V12 H44 M${w - 44} 12 H${w - 12} V44 M12 ${h - 44} V${h - 12} H44 M${w - 44} ${h - 12} H${w - 12} V${h - 44}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></Svg>;

const s = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  hud: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  round: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#fff', borderWidth: 3, borderColor: INK, alignItems: 'center', justifyContent: 'center' },
  score: { minWidth: 130, height: 50, paddingHorizontal: 16, borderRadius: 16, backgroundColor: '#fff', borderWidth: 3, borderColor: INK, alignItems: 'center', justifyContent: 'center' },
  foot: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between' },
  strip: { height: 44, paddingHorizontal: 9, borderRadius: 14, backgroundColor: 'rgba(31,26,56,0.85)', flexDirection: 'row', alignItems: 'center', gap: 5 },
  mid: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  tap: { backgroundColor: CORAL, borderWidth: 4, borderColor: INK, borderRadius: 22, paddingHorizontal: 30, paddingVertical: 2 },
  stamp: { marginTop: -24, borderWidth: 4, borderColor: INK, borderRadius: 18, paddingHorizontal: 20, paddingVertical: 2, alignItems: 'center', transform: [{ rotate: '-3deg' }] },
  end: { borderWidth: 4, borderColor: INK, borderRadius: 24, paddingHorizontal: 26, paddingVertical: 10, alignItems: 'center' },
});
