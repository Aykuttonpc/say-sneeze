import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, AppState, BackHandler, Easing, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badges, Count, Near } from './src/Badges';
import { prizeOf } from './src/badges';
import { claim, stepOf, type Badge } from './src/climb';
import { dayOf, seeded } from './src/days';
import { Bust, type Look } from './src/Face';
import { buzz, NATIVE } from './src/feel';
import { sayGoal } from './src/goals';
import { freeTry } from './src/deal';
import { GOODS, grant, hasGood, lend, untried } from './src/goods';
import { useKeep } from './src/keep';
import { plan } from './src/nudges';
import { MOODS, personOf, PLACES, placeOf } from './src/people';
import { Offer } from './src/Offer';
import { Play, type Ended } from './src/Play';
import { askNudges, setNudges } from './src/remind';
import { bestOf, makeRound, pickCast, type Round } from './src/round';
import { buyPlace, caughtIn, endRound, moveTo, newSave, nextPlace, owns, readSave, wants, type Save, type Took } from './src/save';
import { captionOf, Photo } from './src/Scene';
import { Album, Frames, Page, Places, Purse, Shop } from './src/Screens';
import { play } from './src/sound';
import { Bits, Btn, Card, Coin, CORAL, GRAPE, Icon, INK, MINT, PINK, Pop, Pulse, Rays, Speaker, SUN, T, Tick, font } from './src/ui';
import { useTill } from './src/useTill';
import { brag, More, ShareMark } from './src/More';
import { goodMoment } from './src/review';

type Phase = 'load' | 'home' | 'play' | 'result' | 'album' | 'places' | 'frames' | 'shop' | 'badges';
type Game = { id: number; round: Round; lesson: boolean; daily: number | null; place: string };
type Result = Took & { end: Ended; daily: boolean };
const FONTS: Record<string, number> = Platform.OS === 'web' ? { BowlbyOne_400Regular: require('@expo-google-fonts/bowlby-one/400Regular/BowlbyOne_400Regular.ttf') } : {};

/** The very first round starts with one sneeze that waits for the player. */
function firstRound(): Round {
  const r = makeRound(seeded(7), ['dot', 'gary', 'zoe', 'biscuit'], 1), [a, b] = r.sitters;
  a.moments = [{ from: 1.6, to: 2.9, mood: 'sneeze', group: false }, ...a.moments.filter((m) => m.from > 4.4)];
  b.join = 3.1;
  b.moments = b.moments.filter((m) => m.from > 4.4);
  return r;
}

export default function App() {
  return <SafeAreaProvider><StatusBar style="light" /><Game /></SafeAreaProvider>;
}
function Game() {
  const [font] = useFonts(FONTS), win = useWindowDimensions(), edge = useSafeAreaInsets(), width = Math.min(win.width, 480), height = win.height;
  const [phase, setPhase] = useState<Phase>('load'), at = useRef<Phase>('load'), from = useRef<Phase>('home');
  const [game, setGame] = useState<Game | null>(null), [res, setRes] = useState<Result | null>(null), [won, setWon] = useState(''), [lent, setLent] = useState<string | null>(null);
  const blade = useRef(new Animated.Value(0)).current, busy = useRef(false), rounds = useRef(0);
  const { save, now, keep, sure, ready, sound, flipSound } = useKeep<Save>(newSave, readSave, () => go('home'));
  const till = useTill(ready, async (sku, asked) => {
    const next = grant(now.current, sku);
    if (next !== now.current) keep(!asked ? next : sku === 'frames_filters' ? lend(next, sku) : sku === 'whole_album' ? next : moveTo(next, lend(next, sku).place, Math.random));
    await sure();
    if (asked) { play('buy'); buzz('good'); setWon(GOODS.find((g) => g.sku === sku)?.name ?? ''); }
  });

  const go = (p: Phase) => { at.current = p; setPhase(p); };
  /** Two blades close like a shutter and the screen changes behind them. */
  const cut = (run: () => void) => {
    if (busy.current) return;
    busy.current = true;
    const move = (toValue: number, easing: (n: number) => number) => Animated.timing(blade, { toValue, duration: 150, easing, useNativeDriver: NATIVE });
    move(1, Easing.in(Easing.quad)).start(() => { run(); requestAnimationFrame(() => { busy.current = false; move(0, Easing.out(Easing.quad)).start(); }); });
  };
  const open = (p: Phase) => { play('tap'); from.current = at.current === 'result' ? 'result' : 'home'; cut(() => go(p)); };
  const close = () => { play('tap'); cut(() => go(from.current === 'result' && res ? 'result' : 'home')); };

  function start(daily: number | null, sku: string | null = null) {
    if (sku) keep({ ...now.current, tried: [...now.current.tried, sku] });
    setLent(sku);
    const s = sku ? lend(now.current, sku) : now.current, id = ++rounds.current, group = placeOf(s.place).group;
    if (!s.rounds) { setGame({ id, round: firstRound(), lesson: true, daily: null, place: 'studio' }); go('play'); return; }
    const rand = daily === null ? Math.random : seeded(9000 + daily), who = daily === null ? pickCast(group, (w) => wants(s, w).length, rand) : pickCast('family', () => 3, rand);
    const place = daily === null ? s.place : PLACES.filter((p) => p.group === 'family')[daily % 7].id;
    setGame({ id, round: makeRound(rand, who, daily === null ? Math.max(0, 0.8 - s.rounds * 0.2) : 0, daily === null ? (w) => wants(s, w) : undefined), lesson: false, daily, place });
    go('play');
  }
  const again = (daily: number | null = null) => { play('start'); cut(() => start(daily)); };
  const tryOut = (sku: string) => { play('start'); cut(() => start(null, sku)); };
  const today = dayOf(new Date()), dailyDone = save.daily?.day === today;

  const onEnd = (end: Ended) => {
    const took = endRound(now.current, end.shots, Math.random, game!.daily);
    keep(took.save);
    cut(() => { setRes({ ...took, end, daily: game!.daily !== null }); go('result'); play(took.record ? 'buy' : 'coins'); if (took.record || took.goals.length) { const id = game!.id; goodMoment(() => at.current === 'result' && rounds.current === id); } });
  };
  const pickPlace = (id: string) => {
    let s = now.current;
    if (!owns(s, id)) { const b = buyPlace(s, id); if (!b) { play('nice', 0.6); buzz('bad'); return; } s = b; play('buy'); buzz('good'); } else play('tap');
    keep(moveTo(s, id, Math.random));
  };
  const take = (b: Badge<Save>) => {
    const was = now.current, s = claim(was, b);
    if (s === was) { play('nice', 0.5); return; }
    keep({ ...s, coins: s.coins + prizeOf(stepOf(was, b).tier) });
    play('buy'); buzz('good');
  };

  useEffect(() => {
    if (!ready) return;
    const tell = () => { setNudges(plan(now.current, new Date(), dayOf(new Date()))).catch(() => {}); };
    tell();
    const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') tell(); });
    return () => sub.remove();
  }, [ready, save.nudge, save.daily]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (at.current === 'home' || at.current === 'load') return false; if (at.current === 'play' || at.current === 'result') cut(() => go('home')); else close(); return true; });
    return () => sub.remove();
  });
  if (Platform.OS === 'web') Object.assign((globalThis as any).__sneeze ??= {}, { now, keep, go, start, at });

  if (!ready || (!font && Platform.OS === 'web')) return <View style={{ flex: 1, backgroundColor: SUN }} />;
  const box = { top: edge.top, bottom: edge.bottom }, inner = height - edge.top - edge.bottom - 62, shown = lent ? lend(save, lent) : save;
  const deal = phase !== 'result' ? undefined : GOODS.find((g) => g.sku === (lent && !hasGood(save, g) ? lent : lent ? '' : freeTry(save.rounds, untried(save))));
  return (
    <View style={{ flex: 1, backgroundColor: INK, alignItems: 'center' }}>
      <View style={{ width, flex: 1, overflow: 'hidden' }}>
        {phase === 'home' && <Home save={save} width={width} height={height} {...box} sound={sound} flip={flipSound} dailyDone={dailyDone} onPlay={() => again()} onDaily={() => again(today)} open={open} />}
        {phase === 'play' && game && <Play key={game.id} round={game.round} lesson={game.lesson} place={game.place} frame={shown.frame} width={width} height={height} {...box} best={game.daily === null ? save.best : 0} onEnd={onEnd} onQuit={() => { play('tap'); cut(() => go('home')); }} hook={Platform.OS === 'web' ? (h) => { (globalThis as any).__play = h; } : undefined} />}
        {phase === 'result' && res && <Results res={res} save={save} frame={shown.frame} offer={deal && <Offer good={deal} keep={!!lent} till={till} onTry={() => tryOut(deal.sku)} />} place={game?.place ?? save.place} width={width} height={height} {...box} onAgain={() => again()} onHome={() => { play('tap'); cut(() => go('home')); }} open={open}
          onNudge={() => { askNudges().then((ok) => keep({ ...now.current, nudge: ok ? 'on' : 'off' })).catch(() => keep({ ...now.current, nudge: 'off' })); }} />}
        {phase === 'album' && <Page title="Album" color={GRAPE} {...box} onClose={close}><Album save={save} width={width} height={inner} onShop={() => { play('tap'); go('shop'); }} /></Page>}
        {phase === 'places' && <Page title="Places" color="#1F8FE0" {...box} coins={save.coins} onClose={close}><Places save={save} height={inner} onPick={pickPlace} onShop={() => { play('tap'); go('shop'); }} /><T size={12} color="#fff" style={{ textAlign: 'center' }}>Every place you buy pays 10% more coins</T></Page>}
        {phase === 'frames' && <Page title="Frames" color="#7B2CBF" {...box} onClose={close}><Frames save={save} width={width} height={inner} onPick={(id) => { play('frame'); keep({ ...now.current, frame: id }); }} onShop={() => { play('tap'); go('shop'); }} /></Page>}
        {phase === 'badges' && <Page title="Badges" color="#E8407A" {...box} coins={save.coins} onClose={close}><Badges save={save} onTake={take} /></Page>}
        {phase === 'shop' && <Page title="Shop" color="#17A28A" {...box} onClose={close}><Shop save={save} till={till} /></Page>}
        {!!won && <Pressable accessibilityRole="button" accessibilityLabel="Continue" onPress={() => setWon('')} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(31,26,56,0.75)', alignItems: 'center', justifyContent: 'center' }]}><Pop><Card style={{ padding: 26, alignItems: 'center', backgroundColor: SUN }}><T size={26}>{won}</T><T size={16}>is yours forever</T></Card></Pop><Bits /></Pressable>}
        {[0, 1].map((i) => <Animated.View key={i} pointerEvents="none" style={{ position: 'absolute', left: -40, right: -40, height: height * 0.62, [i ? 'bottom' : 'top']: 0, backgroundColor: i ? INK : '#2C2550', transform: [{ translateY: blade.interpolate({ inputRange: [0, 1], outputRange: [(i ? 1 : -1) * height * 0.75, 0] }) }, { rotate: i ? '-3deg' : '-3deg' }] }} />)}
      </View>
    </View>
  );
}

/** The family on the front page never manages to pose for long. */
function Mess({ width, ids }: { width: number; ids: string[] }) {
  const [look, setLook] = useState<Look[]>(['smile', 'sneeze', 'smile']);
  useEffect(() => {
    let n = 0;
    const id = setInterval(() => { n += 1; const who = n % 3; setLook((l) => l.map((x, i) => (i === who ? (x === 'smile' ? MOODS[(n * 5) % 6] : 'smile') : x))); }, 520);
    return () => clearInterval(id);
  }, []);
  const size = width * 0.44;
  return <View style={{ height: size * 1.2, width }}>{[0, 2, 1].map((i) => <View key={i} style={{ position: 'absolute', left: width * [0.03, 0.28, 0.53][i], top: i === 1 ? size * 0.12 : 0 }}><Pulse by={0.03 + i * 0.01}><Bust p={personOf(ids[i])} look={look[i]} size={size} /></Pulse></View>)}</View>;
}

function Home({ save, width, height, top, bottom, sound, flip, dailyDone, onPlay, onDaily, open }: { save: Save; width: number; height: number; top: number; bottom: number; sound: boolean; flip: () => void; dailyDone: boolean; onPlay: () => void; onDaily: () => void; open: (p: Phase) => void }) {
  const next = nextPlace(save), group = placeOf(save.place).group, total = { family: 48, office: 24, wedding: 36 }[group], ids = { family: ['gary', 'dot', 'zoe'], office: ['kyle', 'brenda', 'steve'], wedding: ['groom', 'bride', 'inlaw'] }[group];
  const tabs: [Phase, string, 'album' | 'places' | 'frames' | 'shop' | 'badges', string][] = [['album', `${caughtIn(save, group)}/${total}`, 'album', 'Album'], ['places', next && save.coins >= next.price ? 'New!' : 'Places', 'places', 'Places'], ['badges', 'Badges', 'badges', 'Badges'], ['frames', 'Frames', 'frames', 'Frames'], ['shop', 'Shop', 'shop', 'Shop']];
  return (
    <View style={{ flex: 1, paddingTop: top + 8, paddingBottom: bottom + 10, paddingHorizontal: 14, justifyContent: 'space-between' }}>
      <Rays size={Math.max(width, height) * 1.5} a={SUN} b="#FFC107" />
      <View style={s.bar}><Pressable accessibilityRole="switch" accessibilityLabel="Sound" accessibilityState={{ checked: sound }} hitSlop={8} onPress={flip} style={s.dot}><Speaker on={sound} /></Pressable><More font={font} look={[s.dot, { backgroundColor: PINK, marginLeft: 8, marginRight: 'auto' }]} onTap={() => play('tap')} /><Purse n={save.coins} /></View>
      <View style={{ alignItems: 'center' }}>
        <Pop tilt={-3}><View style={[s.sign, { backgroundColor: CORAL }]}><T size={Math.min(52, width * 0.115)} color="#fff">SAY SNEEZE</T></View></Pop>
        <T size={15} style={{ marginTop: 8 }}>Ruin the family photo</T>
      </View>
      <Mess width={width - 28} ids={ids} />
      <Card style={{ padding: 9, gap: 3 }}>{save.goals.map((g, i) => <View key={i} style={s.goal}><View style={[s.bullet, { backgroundColor: [CORAL, MINT, SUN][i] }]} /><T size={13} style={{ flex: 1 }}>{sayGoal(g)}</T><Coin size={16} /><T size={13}>{g.pay}</T></View>)}</Card>
      <Pulse by={0.025}><Btn label="PLAY" size={30} onPress={onPlay} /></Pulse>
      <Btn label={dailyDone ? `Daily photo: ${save.daily!.score.toLocaleString('en-US')}` : save.streak.days ? `Daily photo, day ${save.streak.days + 1}` : 'Daily photo'} color={MINT} text={INK} size={17} off={dailyDone} onPress={onDaily} />
      <View style={{ flexDirection: 'row', gap: 6 }}>{tabs.map(([p, text, is, name]) => <Pressable key={p} accessibilityRole="button" accessibilityLabel={name} onPress={() => open(p)} style={[s.tab, text === 'New!' && { backgroundColor: '#FFB3C7' }]}><Icon is={is} /><T size={11}>{text}</T>{p === 'badges' && <Count save={save} />}</Pressable>)}</View>
    </View>
  );
}

function Results({ res, save, frame, offer, place, width, height, top, bottom, onAgain, onHome, open, onNudge }: { res: Result; save: Save; frame: string; offer?: ReactNode; place: string; width: number; height: number; top: number; bottom: number; onAgain: () => void; onHome: () => void; open: (p: Phase) => void; onNudge: () => void }) {
  const best = useMemo(() => bestOf(res.end.shots), [res]), next = nextPlace(save), [count, setCount] = useState(0), photo = Math.min(width * 0.62, height * 0.33);
  useEffect(() => { let n = 0; const id = setInterval(() => { n += 1; setCount(Math.round((res.score * Math.min(n, 14)) / 14)); if (n >= 14) clearInterval(id); }, 40); if (res.fresh.length) { const t = setTimeout(() => play('fresh'), 500); return () => { clearInterval(id); clearTimeout(t); }; } return () => clearInterval(id); }, []);
  const short = save.best - res.score, say = res.record ? 'NEW BEST!' : res.daily ? `Daily photo, day ${save.streak.days}` : res.end.near ? `So close: ${res.end.near}` : short > 0 && short < save.best * 0.35 ? `${short.toLocaleString('en-US')} short of your best` : res.end.fired ? 'Too many nice photos' : 'What a mess';
  const gap = next ? next.price - save.coins : 0;
  return (
    <View style={{ flex: 1, paddingTop: top + 8, paddingBottom: bottom + 10, paddingHorizontal: 14, justifyContent: 'space-between' }}>
      <Rays size={Math.max(width, height) * 1.5} a="#FF6B6B" b="#FF7F7F" />
      <View style={{ alignItems: 'center' }}><T size={44} color="#fff">{count.toLocaleString('en-US')}</T><View style={[s.sign, { backgroundColor: res.record ? SUN : '#fff', paddingVertical: 1 }]}><T size={15}>{say}</T></View></View>
      <View style={{ alignItems: 'center' }}>{best ? <Pop wait={120} tilt={-3}><Photo faces={best.faces} place={place} frame={frame} width={photo} caption={captionOf(best)} /></Pop> : <Pop><Bust p={personOf('biscuit')} look="yawn" size={photo * 0.7} /></Pop>}</View>
      {res.fresh.length > 0 ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`${res.fresh.length} new faces, open the album`} onPress={() => open('album')}><Card style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, height: 58, gap: 4 }}>
          <T size={11} style={{ width: 62 }} lines={2}>{`${res.fresh.length} NEW\n${res.fresh.length > 1 ? 'faces' : 'face'}`}</T>
          {res.fresh.slice(0, Math.floor((width - 120) / 48)).map((f, i) => <Pop key={i} wait={400 + i * 90}><Bust p={personOf(f.who)} look={f.mood} size={44} body={false} /></Pop>)}
        </Card></Pressable>
      ) : <View style={{ height: 4 }} />}
      <Card style={{ padding: 9, gap: 3 }}>
        {res.goals.map((g, i) => <Pop key={`d${i}`} wait={300 + i * 140} style={s.goal}><Tick size={18} /><T size={13} style={{ flex: 1 }}>{sayGoal(g)}</T><T size={13} color="#0B8F6F">+{g.pay}</T></Pop>)}
        {save.goals.slice(0, 3 - res.goals.length).map((g, i) => <View key={i} style={s.goal}><View style={[s.bullet, { backgroundColor: '#D9D4EE' }]} /><T size={13} style={{ flex: 1 }}>{sayGoal(g)}</T><Coin size={15} /><T size={13}>{g.pay}</T></View>)}
      </Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Purse n={save.coins} /><T size={14} color="#fff">+{res.coins}</T>
        {save.rounds >= 3 && save.nudge === 'new' ? <Pressable accessibilityRole="button" accessibilityLabel="Remind me about the daily photo" onPress={onNudge} style={s.pill}><T size={12}>Remind me daily</T></Pressable>
          : next && <Pressable accessibilityRole="button" accessibilityLabel="Places" onPress={() => open('places')} style={[s.pill, gap <= 0 && { backgroundColor: SUN }]}><T size={12}>{gap <= 0 ? `Open ${next.name}!` : `${next.name}: ${gap} to go`}</T></Pressable>}
      </View>
      {offer ?? <Near save={save} onPress={() => open('badges')} />}
      <View style={{ flexDirection: 'row', gap: 10 }}><Btn label="Home" color="#fff" text={INK} size={16} style={{ width: 84, height: 72 }} onPress={onHome} /><Btn label="Share" color={SUN} style={{ width: 64, height: 72 }} onPress={() => { play('tap'); brag(`🤧📸 I ruined a photo for ${res.score} points in Say Sneeze. Beat that.`); }}><ShareMark /></Btn><Pulse by={0.025} style={{ flex: 1 }}><Btn label="AGAIN" color={PINK} size={28} style={{ height: 72 }} onPress={onAgain} /></Pulse></View>
      {res.record && <Bits />}
    </View>
  );
}
const s = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dot: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', borderWidth: 3, borderColor: INK, alignItems: 'center', justifyContent: 'center' },
  sign: { borderWidth: 4, borderColor: INK, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 2 },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 22 },
  bullet: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: INK },
  tab: { flex: 1, height: 62, borderRadius: 16, borderWidth: 3, borderColor: INK, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  pill: { height: 38, paddingHorizontal: 12, borderRadius: 19, borderWidth: 3, borderColor: INK, backgroundColor: '#fff', justifyContent: 'center', flexShrink: 1 },
});
