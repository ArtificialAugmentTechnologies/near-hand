import {
  formatRupees,
  TOP_UP_AMOUNTS,
  WITHDRAW_MIN,
  type Wallet as WalletData,
  type WalletEntry,
} from '@app/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import {
  Appear,
  BottomSheet,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  HeroGradient,
  Icon,
  IconOrb,
  PressableScale,
  Screen,
  showToast,
  Skeleton,
  Text,
} from '@/components/ui';
import { useTopUp, useWallet, useWithdraw } from '@/hooks/useAccount';
import { useDateText } from '@/hooks/useDateText';
import { useNow } from '@/hooks/useNow';
import { useTheme } from '@/theme/ThemeProvider';
import { onGradient, onGradientGlass, onGradientPill, radii, spacing } from '@/theme/tokens';

const onHero = { color: onGradient };

function useLineText() {
  const { t } = useTranslation();
  // Keys are limited by WalletLineKey; i18next can't type placeholders across a key union.
  const lookup = t as unknown as (key: string, options: object) => string;
  return (entry: WalletEntry) => lookup(`wallet.lines.${entry.key}`, entry.params ?? {});
}

export default function Wallet() {
  const { t } = useTranslation();
  const { data, isPending, error, refetch } = useWallet();
  const [sheet, setSheet] = useState<'withdraw' | 'topUp' | null>(null);

  return (
    <Screen title={t('wallet.title')} onBack={() => router.back()}>
      {isPending ? (
        <>
          <Skeleton height={200} radius={radii.xl} />
          <Skeleton height={64} radius={radii.lg} />
          <Skeleton height={64} radius={radii.lg} />
        </>
      ) : error ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <>
          <BalanceCard wallet={data} onAction={setSheet} />
          <History entries={data.entries} />
          <Text variant="caption" color="textSecondary" align="center">
            {t('wallet.demoNote')}
          </Text>
          <WithdrawSheet
            open={sheet === 'withdraw'}
            balance={data.balance}
            onClose={() => setSheet(null)}
          />
          <TopUpSheet open={sheet === 'topUp'} onClose={() => setSheet(null)} />
        </>
      )}
    </Screen>
  );
}

function BalanceCard({
  wallet,
  onAction,
}: {
  wallet: WalletData;
  onAction: (sheet: 'withdraw' | 'topUp') => void;
}) {
  const { t } = useTranslation();
  const { shadows } = useTheme();
  const action = wallet.canWithdraw
    ? { icon: 'outgoing' as const, label: t('wallet.withdraw'), sheet: 'withdraw' as const }
    : wallet.canTopUp
      ? { icon: 'plus' as const, label: t('wallet.topUp'), sheet: 'topUp' as const }
      : null;

  return (
    <View style={{ borderRadius: radii.xl, boxShadow: shadows.glow }}>
      <HeroGradient style={{ borderRadius: radii.xl, padding: spacing[5], gap: spacing[5] }}>
        <View className="flex-row items-center justify-between">
          <Text variant="label" style={onHero}>
            {t('wallet.balance')}
          </Text>
          <View
            className="h-10 w-10 items-center justify-center rounded-full"
            style={{
              backgroundColor: onGradientGlass.fill,
              borderWidth: 1,
              borderColor: onGradientGlass.edge,
            }}
          >
            <Icon name="wallet" tint={onGradient} />
          </View>
        </View>
        <Text variant="display" tabular style={[onHero, { fontSize: 40, lineHeight: 48 }]}>
          {formatRupees(wallet.balance)}
        </Text>
        {action && (
          <PressableScale
            onPress={() => onAction(action.sheet)}
            accessibilityLabel={action.label}
            className="min-h-[52px] flex-row items-center justify-center gap-2 rounded-md px-5"
            style={{ backgroundColor: onGradient }}
          >
            <Icon name={action.icon} tint={onGradientPill} />
            <Text variant="button" style={{ color: onGradientPill }}>
              {action.label}
            </Text>
          </PressableScale>
        )}
      </HeroGradient>
    </View>
  );
}

function History({ entries }: { entries: WalletEntry[] }) {
  const { t } = useTranslation();
  const { ago } = useDateText();
  const now = useNow(60_000);
  const text = useLineText();

  if (entries.length === 0) {
    return <EmptyState icon="wallet" title={t('wallet.empty')} />;
  }
  return (
    <View className="gap-3">
      <Text variant="h3">{t('wallet.history')}</Text>
      <Card>
        <View className="gap-4">
          {entries.map((entry, index) => {
            const incoming = entry.amount > 0;
            return (
              <Appear key={entry.id} index={index}>
                <View className="flex-row items-center gap-3">
                  <IconOrb
                    icon={incoming ? 'incoming' : 'outgoing'}
                    tone={incoming ? 'mint' : 'rose'}
                    size={40}
                  />
                  <View className="flex-1">
                    <Text variant="bodyStrong" numberOfLines={2}>
                      {text(entry)}
                    </Text>
                    <Text variant="caption" color="textSecondary">
                      {ago(entry.at, now)}
                    </Text>
                  </View>
                  <Text variant="price" tabular color={incoming ? 'successText' : 'textPrimary'}>
                    {`${incoming ? '+' : '−'}${formatRupees(Math.abs(entry.amount))}`}
                  </Text>
                </View>
              </Appear>
            );
          })}
        </View>
      </Card>
    </View>
  );
}

function WithdrawSheet({
  open,
  balance,
  onClose,
}: {
  open: boolean;
  balance: number;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const withdraw = useWithdraw();
  const options = [...new Set([500, 1000, balance])].filter(
    (amount) => amount >= WITHDRAW_MIN && amount <= balance,
  );
  const [picked, setPicked] = useState<number | null>(null);
  const amount = picked !== null && options.includes(picked) ? picked : (options.at(-1) ?? 0);

  return (
    <BottomSheet open={open} onClose={onClose} title={t('wallet.withdrawTitle')}>
      <Text color="textSecondary">{t('wallet.withdrawBody')}</Text>
      {options.length === 0 ? (
        <Text color="warningText">
          {t('wallet.minimum', { amount: formatRupees(WITHDRAW_MIN) })}
        </Text>
      ) : (
        <>
          <View className="flex-row flex-wrap gap-2">
            {options.map((value) => (
              <Chip
                key={value}
                label={
                  value === balance
                    ? t('wallet.amountAll', { amount: formatRupees(value) })
                    : formatRupees(value)
                }
                selected={value === amount}
                onPress={() => setPicked(value)}
              />
            ))}
          </View>
          <Button
            hero
            icon="outgoing"
            label={t('wallet.withdrawAmount', { amount: formatRupees(amount) })}
            loading={withdraw.isPending}
            onPress={() =>
              withdraw.mutate(amount, {
                onSuccess: () => {
                  showToast(t('wallet.withdrawn', { amount: formatRupees(amount) }), 'success');
                  onClose();
                },
              })
            }
          />
        </>
      )}
    </BottomSheet>
  );
}

function TopUpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const topUp = useTopUp();
  const [amount, setAmount] = useState<number>(TOP_UP_AMOUNTS[1]);

  return (
    <BottomSheet open={open} onClose={onClose} title={t('wallet.topUpTitle')}>
      <Text color="textSecondary">{t('wallet.topUpBody')}</Text>
      <View className="flex-row flex-wrap gap-2">
        {TOP_UP_AMOUNTS.map((value) => (
          <Chip
            key={value}
            label={formatRupees(value)}
            selected={value === amount}
            onPress={() => setAmount(value)}
          />
        ))}
      </View>
      <Button
        hero
        icon="plus"
        label={t('wallet.topUpAmount', { amount: formatRupees(amount) })}
        loading={topUp.isPending}
        onPress={() =>
          topUp.mutate(amount, {
            onSuccess: () => {
              showToast(t('wallet.added', { amount: formatRupees(amount) }), 'success');
              onClose();
            },
          })
        }
      />
    </BottomSheet>
  );
}
