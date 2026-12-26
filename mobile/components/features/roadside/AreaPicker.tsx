import { localityById } from '@app/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { BottomSheet, Icon, PressableScale, Text } from '@/components/ui';
import { useLocalityOptions } from '@/hooks/useLocalityOptions';
import { useLocale } from '@/i18n';
import { onGradient, onGradientGlass } from '@/theme/tokens';

interface AreaPickerProps {
  value: string;
  onChange: (localityId: string) => void;
  /** White on the brand gradient, showing just the area's name: for headers. */
  onHero?: boolean;
}

/** A compact "Near Fairlands ▾" that opens the list of areas. */
export function AreaPicker({ value, onChange, onHero = false }: AreaPickerProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const options = useLocalityOptions();
  const [open, setOpen] = useState(false);
  const area = localityById(value)?.name[locale] ?? '';

  return (
    <>
      {onHero ? (
        <PressableScale
          onPress={() => setOpen(true)}
          accessibilityLabel={t('customer.changeArea', { area })}
          containerStyle={{ alignSelf: 'flex-start', maxWidth: '100%' }}
          className="min-h-[44px] flex-row items-center gap-1.5 rounded-full py-1.5 pl-2.5 pr-3"
          style={{
            backgroundColor: onGradientGlass.fill,
            borderWidth: 1,
            borderColor: onGradientGlass.edge,
          }}
        >
          <Icon name="pin" size={18} tint={onGradient} />
          <Text
            variant="bodyStrong"
            numberOfLines={1}
            style={{ color: onGradient, flexShrink: 1 }}
          >
            {area}
          </Text>
          <Icon name="chevronDown" size={16} tint={onGradient} />
        </PressableScale>
      ) : (
        <PressableScale
          onPress={() => setOpen(true)}
          accessibilityLabel={`${t('fields.locality')}, ${area}`}
          containerStyle={{ alignSelf: 'flex-start' }}
          className="min-h-[44px] flex-row items-center gap-1.5 rounded-full border border-glassEdge bg-glass px-4"
        >
          <Icon name="pin" size={16} color="secondaryText" />
          <Text variant="label">{t('shops.near', { area })}</Text>
          <Icon name="chevronDown" size={16} color="textSecondary" />
        </PressableScale>
      )}
      <BottomSheet open={open} onClose={() => setOpen(false)} title={t('fields.locality')}>
        <View accessibilityRole="radiogroup">
          {options.map((option) => {
            const checked = option.value === value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ checked }}
                aria-checked={checked}
                onPress={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className="min-h-[52px] flex-row items-center justify-between gap-2 border-b border-border py-3"
              >
                <Text
                  variant={checked ? 'bodyStrong' : 'body'}
                  color={checked ? 'primaryText' : 'textPrimary'}
                >
                  {option.label}
                </Text>
                {checked && <Icon name="check" color="primaryText" />}
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </>
  );
}
