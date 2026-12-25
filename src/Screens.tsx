import { useEffect, useState, type ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { Bust } from './Face';
import { GOODS, hasGood, SITE } from './goods';
import { FRAMES, MOODS, PEOPLE, PLACES, type Person } from './people';
import { caughtIn, cell, hasFrame, owns, type Save } from './save';
import { Backdrop, Paper, Photo } from './Scene';
import { Btn, Card, Coin, CORAL, Cross, INK, Lock, MINT, PINK, SUN, T, Tick } from './ui';
import type { Till } from './useTill';

export function Page({ title, color, top, bottom, coins, onClose, children }: { title: string; color: string; top: number; bottom: number; coins?: number; onClose: () => void; children: ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: color, paddingTop: top + 8, paddingBottom: bottom + 8, paddingHorizontal: 12 }}>
      <View style={s.head}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" hitSlop={10} onPress={onClose} style={s.close}><Cross /></Pressable>
        <T size={24} color="#fff" style={{ flex: 1, textAlign: 'center' }}>{title}</T>
        {coins === undefined ? <View style={{ width: 44 }} /> : <Purse n={coins} />}
      </View>
      {children}
    </View>
  );
}
export const Purse = ({ n }: { n: number }) => <View accessibilityLabel={`${n} coins`} style={s.purse}><Coin /><T size={15}>{n.toLocaleString('en-US')}</T></View>;

const GROUPS: [Person['group'], string, number][] = [['family', 'Family', 48], ['office', 'Office', 24], ['wedding', 'Wedding', 36]];
export function Album({ save, width, height, onShop }: { save: Save; width: number; height: number; onShop: () => void }) {
  const [group, setGroup] = useState<Person['group']>(PLACES.find((p) => p.id === save.place)?.group ?? 'family');
  const list = PEOPLE.filter((p) => p.group === group), open = group === 'family' || save.packs.includes(group), row = Math.min(66, (height - 108) / list.length), one = Math.min((width - 24 - 66) / 6, row);
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 6, height: 44, marginTop: 8 }}>
        {GROUPS.map(([id, name, all]) => <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: id === group }} accessibilityLabel={name} onPress={() => setGroup(id)} style={[s.tab, id === group && { backgroundColor: SUN }]}><T size={12}>{name}</T><T size={10} style={{ marginTop: -3 }}>{caughtIn(save, id)}/{all}</T></Pressable>)}
      </View>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        {list.map((p) => (
          <View key={p.id} style={{ flexDirection: 'row', height: row, alignItems: 'center' }}>
            <T size={11} color="#fff" lines={2} style={{ width: 62, lineHeight: 13 }}>{p.name}</T>
            {MOODS.map((m) => { const c = cell(save, p.id, m); return <View key={m} accessibilityLabel={`${p.name}, ${m}${c ? '' : ', missing'}`} style={{ width: one, height: row, padding: 1.5 }}><View style={[s.cell, { backgroundColor: c === 2 ? SUN : c ? '#fff' : '#ffffff22' }]}><Bust p={p} look={c ? m : 'smile'} gone={!c} size={Math.min(one, row) * 0.8} body={false} /></View></View>; })}
          </View>
        ))}
      </View>
      {open ? <T size={11} color="#fff" style={{ textAlign: 'center' }}>Gold: caught with 3 or more bad faces</T> : <Btn label="Get these people" color={PINK} size={17} onPress={onShop} />}
    </>
  );
}

export function Places({ save, height, onPick, onShop }: { save: Save; height: number; onPick: (id: string) => void; onShop: () => void }) {
  const h = Math.min(132, (height - 96) / 4);
  return (
    <View style={s.grid}>
      {PLACES.map((p) => {
        const mine = owns(save, p.id), on = save.place === p.id, can = p.price > 0 && save.coins >= p.price;
        return (
          <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${p.name}${mine ? '' : p.price > 0 ? `, ${p.price} coins` : ', in the shop'}`} onPress={() => (mine || p.price > 0 ? onPick(p.id) : onShop())} style={{ width: '33.33%', height: h, padding: 4 }}>
            <View style={[s.tile, on && { borderColor: SUN, borderWidth: 5 }]}>
              <Backdrop id={p.id} />
              {!mine && <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(31,26,56,0.45)' }]} />}
              <View style={[s.tag, can && !mine && { backgroundColor: SUN }]}>{mine ? on && <Tick size={15} /> : p.price > 0 ? <Coin size={15} /> : <Lock size={14} />}<T size={mine || p.price < 0 ? (p.name.length > 9 ? 9 : 10.5) : 12}>{mine || p.price < 0 ? p.name : p.price}</T></View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const SHOW = [{ who: 'dot', mood: 'sneeze' as const, tell: false }, { who: 'gary', mood: 'derp' as const, tell: false }, { who: 'zoe', mood: 'scream' as const, tell: false }];
export function Frames({ save, width, height, onPick, onShop }: { save: Save; width: number; height: number; onPick: (id: string) => void; onShop: () => void }) {
  const [look, setLook] = useState(save.frame), mine = hasFrame(save, look), big = Math.min(width * 0.6, height * 0.36), h = Math.min(80, (height - big * 1.05 - 160) / 3);
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-evenly' }}>
      <Photo faces={SHOW} place={save.place} frame={look} width={big} caption={FRAMES.find((f) => f.id === look)!.name} />
      <View style={[s.grid, { flexGrow: 0, alignSelf: 'stretch' }]}>
        {FRAMES.map((f) => <Pressable key={f.id} accessibilityRole="button" accessibilityLabel={`${f.name} frame`} onPress={() => { setLook(f.id); if (hasFrame(save, f.id)) onPick(f.id); }} style={{ width: '20%', height: h, padding: 4 }}><View style={[s.tile, look === f.id && { borderColor: SUN, borderWidth: 5 }]}><Paper frame={f} w={90} h={90} /><View style={{ position: 'absolute', left: '22%', right: '22%', top: '18%', bottom: '30%', backgroundColor: f.tint ?? MINT, borderWidth: 2, borderColor: INK }} /></View></Pressable>)}
      </View>
      <Btn label={mine ? (save.frame === look ? 'In use' : 'Use it') : 'Unlock 12 frames'} color={mine ? MINT : PINK} size={18} style={{ alignSelf: 'stretch' }} off={mine && save.frame === look} onPress={() => (mine ? onPick(look) : onShop())} />
    </View>
  );
}

const FACE: Record<string, [string, 'sneeze' | 'blink' | 'yawn' | 'scream' | 'derp' | 'burp'][]> = { whole_album: [['bride', 'scream'], ['kyle', 'derp']], wedding_disaster: [['lily', 'sneeze'], ['chad', 'burp']], office_party: [['steve', 'yawn'], ['brenda', 'scream']], frames_filters: [] };
export function Shop({ save, till }: { save: Save; till: Till }) {
  useEffect(() => { till.look(); }, []);
  const off = till.off(GOODS[0], GOODS.slice(1).filter((g) => !hasGood(save, g)));
  const links: [string, () => void][] = [[till.busy === 'restore' ? 'Restoring...' : 'Restore purchases', till.bringBack], ['Privacy', () => { Linking.openURL(`${SITE}privacy.html`).catch(() => {}); }], ['Support', () => { Linking.openURL(SITE).catch(() => {}); }]];
  return (
    <View style={{ flex: 1, justifyContent: 'space-evenly' }}>
      {GOODS.map((g) => {
        const mine = hasGood(save, g), price = till.price(g.sku, g.usd);
        return (
          <Card key={g.sku} style={{ backgroundColor: g.color, flexDirection: 'row', alignItems: 'center', padding: 8, height: 108, overflow: 'hidden' }}>
            <View style={{ width: 96, height: 100, alignItems: 'center', justifyContent: 'center' }}>
              {FACE[g.sku].map(([who, mood], i) => <View key={who} style={{ position: 'absolute', left: i * 32 - 4, top: i * 10 + 2, transform: [{ rotate: i ? '9deg' : '-9deg' }] }}><Bust p={PEOPLE.find((p) => p.id === who)!} look={mood} size={68} /></View>)}
              {!FACE[g.sku].length && <View style={{ transform: [{ rotate: '-8deg' }] }}><Photo faces={[SHOW[0]]} place="beach" frame={FRAMES[4].id} width={76} /></View>}
            </View>
            <View style={{ flex: 1, paddingHorizontal: 6 }}><T size={17} color="#fff">{g.name}</T><T size={11} color="#fff" lines={2}>{g.line}</T>
              {mine ? <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', height: 34 }}><Tick /><T size={14} color="#fff">Yours forever</T></View> : <Btn label={till.busy === g.sku ? '...' : price} color={SUN} text={INK} size={15} style={{ marginTop: 3, height: 40 }} off={!!till.busy} onPress={() => till.pay(g.sku)} />}
            </View>
            {g === GOODS[0] && off > 0 && !mine && <View style={{ position: 'absolute', right: 4, top: 3, transform: [{ rotate: '4deg' }], backgroundColor: SUN, borderRadius: 12, borderWidth: 3, borderColor: INK, paddingHorizontal: 8, paddingVertical: 1 }}><T size={12}>{`SAVE ${off}%`}</T></View>}
          </Card>
        );
      })}
      <T size={11} color="#fff" style={{ textAlign: 'center' }}>One payment. No ads, no subscription.</T>
      {till.note ? <Pressable accessibilityRole="button" onPress={till.hush} hitSlop={8} style={s.links}><T size={12} color={SUN}>{till.note}</T></Pressable>
        : <View style={s.links}>{links.map(([name, go]) => <Pressable key={name} accessibilityRole="link" accessibilityLabel={name} onPress={go} hitSlop={{ top: 8, bottom: 10, left: 6, right: 6 }}><T size={12} color="#fff" style={{ textDecorationLine: 'underline' }}>{name}</T></Pressable>)}</View>}
    </View>
  );
}
const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', height: 46, gap: 6 },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', borderWidth: 3, borderColor: INK, alignItems: 'center', justifyContent: 'center' },
  purse: { height: 38, paddingHorizontal: 10, borderRadius: 19, backgroundColor: '#fff', borderWidth: 3, borderColor: INK, flexDirection: 'row', alignItems: 'center', gap: 5 },
  tab: { flex: 1, borderRadius: 13, borderWidth: 3, borderColor: INK, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  cell: { flex: 1, borderRadius: 9, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  grid: { flexGrow: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center' },
  tile: { flex: 1, borderRadius: 12, borderWidth: 3, borderColor: INK, overflow: 'hidden' },
  tag: { position: 'absolute', left: 4, right: 4, bottom: 4, height: 24, borderRadius: 8, backgroundColor: '#fff', borderWidth: 2, borderColor: INK, flexDirection: 'row', gap: 4, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  links: { height: 22, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 20 },
});
