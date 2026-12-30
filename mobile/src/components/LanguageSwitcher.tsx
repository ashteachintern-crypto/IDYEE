import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../i18n';
import { colors } from '../theme';

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Three-option pill switcher (English / Hindi / Marathi) that updates app language immediately. */
export function LanguageSwitcher({
  variant = 'light',
  compact = false,
  style,
}: LanguageSwitcherProps) {
  const { language, setLanguage } = useApp();
  const isDark = variant === 'dark';

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Language selector"
      style={[
        styles.container,
        isDark ? styles.containerDark : styles.containerLight,
        compact ? styles.containerCompact : null,
        style,
      ]}
    >
      {LANGUAGE_OPTIONS.map((opt) => {
        const active = language === opt.code;
        return (
          <Pressable
            key={opt.code}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={opt.englishLabel}
            onPress={() => void setLanguage(opt.code)}
            style={({ pressed }) => [
              styles.option,
              compact ? styles.optionCompact : null,
              active ? (isDark ? styles.optionActiveDark : styles.optionActiveLight) : null,
              pressed && !active ? { opacity: 0.78 } : null,
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                compact ? styles.labelCompact : null,
                isDark ? styles.labelDark : styles.labelLight,
                active ? (isDark ? styles.labelActiveDark : styles.labelActiveLight) : null,
              ]}
            >
              {opt.nativeLabel}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    padding: 3,
    gap: 3,
    borderWidth: 1,
  },
  containerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: '#cfe0f4',
  },
  containerDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  containerCompact: {
    padding: 2,
    gap: 2,
  },
  option: {
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCompact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  optionActiveLight: {
    backgroundColor: '#0c54b5',
  },
  optionActiveDark: {
    backgroundColor: colors.white,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
  labelCompact: {
    fontSize: 11,
  },
  labelLight: {
    color: '#234166',
  },
  labelDark: {
    color: 'rgba(255, 255, 255, 0.88)',
  },
  labelActiveLight: {
    color: colors.white,
  },
  labelActiveDark: {
    color: '#072748',
  },
});
