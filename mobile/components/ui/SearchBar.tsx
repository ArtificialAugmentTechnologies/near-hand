import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, TextInput, View } from 'react-native';
import { detectScript, fontFamily } from '@/theme/fonts';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, typeScale } from '@/theme/tokens';
import { Icon } from './Icon';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  /** Read out by screen readers; the placeholder alone disappears once typing starts. */
  label: string;
}

/** A rounded search field with a clear button. Solid white, so it reads on any backdrop. */
export function SearchBar({ value, onChangeText, placeholder, label }: SearchBarProps) {
  const { t } = useTranslation();
  const { colors, shadows } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View
      className="min-h-[52px] flex-row items-center gap-2 bg-surface pl-4 pr-1"
      style={{
        borderRadius: radii.md,
        borderWidth: 1.5,
        borderColor: focused ? colors.primary : colors.border,
        boxShadow: shadows.card,
      }}
    >
      <Icon name="search" color={focused ? 'primaryText' : 'textSecondary'} />
      <TextInput
        accessibilityLabel={label}
        accessibilityRole="search"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        selectionColor={colors.primary}
        returnKeyType="search"
        autoCorrect={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="min-w-0 flex-1 py-3 outline-none"
        style={{
          color: colors.textPrimary,
          fontSize: typeScale.body.size,
          fontFamily: fontFamily(detectScript(value || placeholder), 'regular', false),
        }}
      />
      {value !== '' && (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel={t('customer.clearSearch')}
          hitSlop={4}
          className="h-11 w-11 items-center justify-center rounded-full"
        >
          <Icon name="close" color="textSecondary" />
        </Pressable>
      )}
    </View>
  );
}
