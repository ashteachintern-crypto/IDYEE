import React, { useMemo, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../i18n';
import { cardShadow, colors } from '../theme';
import { Icon } from './Icon';

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
  large?: boolean;
  inline?: boolean;
  style?: StyleProp<ViewStyle>;
}

interface AnchorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Globe dropdown selector with search bar so users can pick or search languages cleanly. */
export function LanguageSwitcher({
  variant = 'light',
  compact = false,
  large = false,
  inline = false,
  style,
}: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useApp();
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const isDark = variant === 'dark';
  const isMobileViewport = winWidth < 640;
  const triggerRef = useRef<React.ComponentRef<typeof View>>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);

  const currentOption = LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return LANGUAGE_OPTIONS;
    return LANGUAGE_OPTIONS.filter(
      (opt) =>
        opt.nativeLabel.toLowerCase().includes(query) ||
        opt.englishLabel.toLowerCase().includes(query) ||
        opt.code.toLowerCase().includes(query),
    );
  }, [search]);

  const closeDropdown = () => {
    setOpen(false);
    setSearch('');
  };

  const openDropdown = () => {
    if (open) {
      closeDropdown();
      return;
    }
    setSearch('');
    if (inline || isMobileViewport) {
      setAnchor(null);
      setOpen(true);
      return;
    }
    const node = triggerRef.current as unknown as {
      getBoundingClientRect?: () => { left: number; top: number; width: number; height: number };
      measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void;
    } | null;
    if (Platform.OS === 'web' && node && typeof node.getBoundingClientRect === 'function') {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setAnchor({ x: rect.left, y: rect.top, width: rect.width, height: rect.height });
      } else {
        setAnchor(null);
      }
      setOpen(true);
      return;
    }
    setAnchor(null);
    setOpen(true);
    if (node && typeof node.measureInWindow === 'function') {
      node.measureInWindow((x: number, y: number, width: number, height: number) => {
        if (width > 0 && height > 0) {
          setAnchor({ x, y, width, height });
        }
      });
    }
  };

  const dropdownWidth = isMobileViewport
    ? Math.min(340, Math.max(220, winWidth - 28))
    : Math.min(268, Math.max(220, winWidth - 24));
  const estHeight = Math.min(290, 96 + Math.max(filteredOptions.length, 1) * 48);

  let popoverPosition: ViewStyle;
  if (!isMobileViewport && anchor) {
    const alignRight = anchor.x + anchor.width / 2 > winWidth / 2;
    const rawLeft = alignRight ? anchor.x + anchor.width - dropdownWidth : anchor.x;
    const left = Math.max(12, Math.min(rawLeft, winWidth - dropdownWidth - 12));
    const opensAbove =
      anchor.y + anchor.height + estHeight + 16 > winHeight && anchor.y > estHeight + 16;
    const rawTop = opensAbove ? anchor.y - estHeight - 6 : anchor.y + anchor.height + 6;
    const top = Math.max(12, Math.min(rawTop, winHeight - estHeight - 12));
    popoverPosition = { position: 'absolute', left, top, width: dropdownWidth };
  } else {
    const mobileTop = Math.min(72, Math.max(12, winHeight - estHeight - 20));
    popoverPosition = {
      width: dropdownWidth,
      alignSelf: 'center',
      marginTop: isMobileViewport ? mobileTop : 0,
    };
  }

  const renderPickerContent = (showHeader: boolean) => (
    <>
      {showHeader ? (
        <View style={styles.dropdownHeader}>
          <Icon name="globe" size={15} color="#0c54b5" strokeWidth={2.1} />
          <Text style={styles.dropdownTitle}>{t('Select Language')}</Text>
          <Pressable onPress={closeDropdown} hitSlop={10} style={styles.closeBtn}>
            <Icon name="close" size={14} color={colors.muted} />
          </Pressable>
        </View>
      ) : null}

      <View style={styles.searchBox}>
        <Icon name="search" size={14} color={colors.subtle} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t('Search language...')}
          placeholderTextColor={colors.subtle}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.searchInput}
        />
        {search ? (
          <Pressable onPress={() => setSearch('')} hitSlop={10}>
            <Icon name="close" size={13} color={colors.subtle} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        style={styles.listScroll}
      >
        {filteredOptions.length ? (
          filteredOptions.map((opt) => {
            const active = language === opt.code;
            return (
              <Pressable
                key={opt.code}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => {
                  void setLanguage(opt.code);
                  closeDropdown();
                }}
                style={({ pressed }) => [
                  styles.optionRow,
                  active ? styles.optionRowActive : null,
                  pressed && !active ? styles.optionRowPressed : null,
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optionNative, active ? styles.optionNativeActive : null]}>
                    {opt.nativeLabel}
                  </Text>
                  {opt.englishLabel !== opt.nativeLabel ? (
                    <Text style={styles.optionSub}>{opt.englishLabel}</Text>
                  ) : null}
                </View>
                {active ? <Icon name="check" size={16} color="#0c54b5" strokeWidth={2.4} /> : null}
              </Pressable>
            );
          })
        ) : (
          <Text style={styles.emptyText}>{t('No matching languages')}</Text>
        )}
      </ScrollView>
    </>
  );

  return (
    <>
      <View ref={triggerRef} collapsable={false} style={style}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Select Language')}
          accessibilityState={{ expanded: open }}
          onPress={openDropdown}
          hitSlop={6}
          style={({ pressed }) => [
            styles.trigger,
            isDark ? styles.triggerDark : styles.triggerLight,
            compact ? styles.triggerCompact : null,
            large ? styles.triggerLarge : null,
            pressed ? { opacity: 0.85 } : null,
          ]}
        >
          <View
            style={[
              styles.globeWrap,
              isDark ? styles.globeWrapDark : styles.globeWrapLight,
              large ? styles.globeWrapLarge : null,
            ]}
          >
            <Icon
              name="globe"
              size={large ? 18 : compact ? 14 : 15}
              color={isDark ? colors.white : '#0c54b5'}
              strokeWidth={2.1}
            />
          </View>
          <Text
            numberOfLines={1}
            style={[
              styles.triggerLabel,
              compact ? styles.triggerLabelCompact : null,
              large ? styles.triggerLabelLarge : null,
              isDark ? styles.triggerLabelDark : styles.triggerLabelLight,
            ]}
          >
            {currentOption.nativeLabel}
          </Text>
          <Icon
            name="chevronDown"
            size={large ? 16 : compact ? 13 : 14}
            color={isDark ? 'rgba(255,255,255,0.86)' : '#4a688d'}
            strokeWidth={2.2}
          />
        </Pressable>

        {inline && open ? (
          <View style={styles.inlineCard}>{renderPickerContent(false)}</View>
        ) : null}
      </View>

      {!inline ? (
        <Modal
          visible={open}
          transparent
          animationType="fade"
          onRequestClose={closeDropdown}
        >
          <View style={[styles.backdrop, !anchor && !isMobileViewport ? styles.backdropCentered : null]}>
            <Pressable
              accessibilityLabel={t('Close')}
              style={StyleSheet.absoluteFill}
              onPress={closeDropdown}
            />
            <View style={[styles.dropdownCard, popoverPosition]}>
              {renderPickerContent(true)}
            </View>
          </View>
        </Modal>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 7,
    borderWidth: 1,
  },
  triggerCompact: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    gap: 6,
  },
  triggerLarge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 9,
  },
  triggerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: '#cfe0f4',
    ...cardShadow,
  },
  triggerDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  globeWrap: {
    width: 22,
    height: 22,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  globeWrapLarge: {
    width: 28,
    height: 28,
  },
  globeWrapLight: {
    backgroundColor: '#e9f2fe',
  },
  globeWrapDark: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  triggerLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  triggerLabelCompact: {
    fontSize: 12,
  },
  triggerLabelLarge: {
    fontSize: 15,
  },
  triggerLabelLight: {
    color: '#123158',
  },
  triggerLabelDark: {
    color: colors.white,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 20, 42, 0.26)',
  },
  backdropCentered: {
    justifyContent: 'center',
    padding: 20,
  },
  dropdownCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#cfe0f4',
    padding: 12,
    zIndex: 2,
    ...cardShadow,
  },
  inlineCard: {
    marginTop: 8,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#cfe0f4',
    padding: 10,
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 8,
  },
  dropdownTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '800',
    color: '#0b2b55',
  },
  closeBtn: {
    width: 26,
    height: 26,
    borderRadius: 999,
    backgroundColor: '#f1f6fd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#f4f8fe',
    borderWidth: 1,
    borderColor: '#d7e4f5',
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: Platform.OS === 'web' ? 16 : 13.5,
    color: colors.ink,
    paddingVertical: 0,
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as Record<string, unknown>) : null),
  },
  listScroll: {
    maxHeight: 220,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  optionRowActive: {
    backgroundColor: '#eaf2fe',
  },
  optionRowPressed: {
    backgroundColor: '#f5f9fe',
  },
  optionNative: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.navy,
  },
  optionNativeActive: {
    color: '#0c54b5',
  },
  optionSub: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 1,
  },
  emptyText: {
    fontSize: 12.5,
    color: colors.muted,
    textAlign: 'center',
    paddingVertical: 14,
  },
});
