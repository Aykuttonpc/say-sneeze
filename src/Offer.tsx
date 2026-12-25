import { View } from 'react-native';
import { Btn, Card, INK, MINT, PINK, T } from './ui';
import type { Good } from './goods';
import type { Till } from './useTill';

/** One line on the result card: a free round with something new, or a way to keep what was just tried. */
export function Offer({ good, keep, till, onTry }: { good: Good; keep: boolean; till: Till; onTry: () => void }) {
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 7, paddingLeft: 12, height: 58 }}>
      <View style={{ flex: 1 }}><T size={14}>{good.name}</T><T size={11}>{till.note || (keep ? 'Liked it? Keep it' : 'Yours for one round, free')}</T></View>
      <Btn label={keep ? (till.busy === good.sku ? '...' : till.price(good.sku, good.usd)) : 'Try it'} color={keep ? PINK : MINT} text={keep ? '#fff' : INK} size={14} style={{ width: 104, height: 40 }} off={!!till.busy} onPress={() => (keep ? till.pay(good.sku) : onTry())} />
    </Card>
  );
}
