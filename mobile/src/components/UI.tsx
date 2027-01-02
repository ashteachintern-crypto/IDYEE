import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { cardShadow, colors, radius } from '../theme';
import { Icon, type IconName } from './Icon';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'green' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  small?: boolean;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  small = false,
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  textColor,
  style,
}: ButtonProps) {
  const palette = {
    primary: { bg: '#0c54b5', border: 'transparent', text: colors.white },
    secondary: { bg: '#e8f1fc', border: '#c9ddf5', text: '#0b4494' },
    ghost: { bg: colors.surface, border: '#cfe0f4', text: '#0a3a75' },
    green: { bg: colors.emerald, border: 'transparent', text: colors.white },
    danger: { bg: colors.dangerBg, border: colors.dangerBorder, text: colors.dangerText },
  }[variant];
  const resolvedTextColor = textColor ?? palette.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: palette.border === 'transparent' ? 0 : 1,
          paddingVertical: small ? 8 : 12,
          paddingHorizontal: small ? 12 : 16,
          opacity: disabled || loading ? 0.55 : pressed ? 0.88 : 1,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={resolvedTextColor} />
      ) : (
        <View style={styles.btnInner}>
          {icon ? <Icon name={icon} size={small ? 14 : 16} color={resolvedTextColor} /> : null}
          <Text style={[styles.btnText, { color: resolvedTextColor, fontSize: small ? 12 : 14 }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Pill({
  label,
  tone = 'green',
}: {
  label: string;
  tone?: 'green' | 'purple' | 'amber' | 'rose' | 'gray';
}) {
  const t = {
    green: { bg: colors.emeraldSoft, text: colors.emeraldInk },
    purple: { bg: colors.lavender, text: colors.purpleMid },
    amber: { bg: colors.amberSoft, text: colors.amberInk },
    rose: { bg: colors.roseSoft, text: colors.rose },
    gray: { bg: '#f1f0f5', text: colors.muted },
  }[tone];

  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <Text style={[styles.pillText, { color: t.text }]}>{label}</Text>
    </View>
  );
}

interface FieldProps {
  label: string;
  required?: boolean;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: TextInputProps['autoComplete'];
  webInputType?: 'date' | 'time';
  editable?: boolean;
  multiline?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Field({
  label,
  required = false,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  autoComplete,
  webInputType,
  editable = true,
  multiline = false,
  style,
}: FieldProps) {
  const [passwordVisible, setPasswordVisible] = React.useState(false);
  const pickerInputRef = React.useRef<HTMLInputElement>(null);
  const openDateTimePicker = () => {
    const input = pickerInputRef.current;
    if (!input) return;
    try {
      if (typeof input.showPicker === 'function') {
        input.showPicker();
        return;
      }
      input.click();
    } catch {
      input.focus();
      input.click();
    }
  };

  const nativeInput = (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.subtle}
      secureTextEntry={secureTextEntry ? !passwordVisible : false}
      keyboardType={keyboardType ?? (webInputType && Platform.OS !== 'web' ? 'numbers-and-punctuation' : undefined)}
      autoCapitalize={autoCapitalize}
      autoComplete={autoComplete}
      editable={editable}
      multiline={multiline}
      style={[
        styles.input,
        secureTextEntry ? styles.secureInput : null,
        multiline ? { minHeight: 88, textAlignVertical: 'top' } : null,
        !editable ? { backgroundColor: '#f5f4fa', color: colors.muted } : null,
      ]}
    />
  );
  const webDateTimeInput = webInputType && Platform.OS === 'web' ? (
    <input
      ref={pickerInputRef}
      aria-label={label}
      type={webInputType}
      value={value}
      placeholder={placeholder}
      disabled={!editable}
      onChange={(event) => onChangeText(event.currentTarget.value)}
      style={{
        boxSizing: 'border-box',
        width: '100%',
        minHeight: 44,
        border: `1px solid ${colors.inputBorder}`,
        borderRadius: radius.md,
        backgroundColor: colors.surface,
        color: colors.ink,
        padding: '10px 44px 10px 13px',
        fontSize: 14,
        fontFamily: 'inherit',
      }}
    />
  ) : null;
  const input = webDateTimeInput ?? nativeInput;

  return (
    <View style={[styles.field, style]}>
      <Text style={styles.fieldLabel}>
        {label}{required ? <Text style={styles.requiredMark}> *</Text> : null}
      </Text>
      {secureTextEntry ? (
        <View style={styles.secureInputWrap}>
          {input}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
            onPress={() => setPasswordVisible((visible) => !visible)}
            hitSlop={8}
            style={styles.passwordToggle}
          >
            <Icon name={passwordVisible ? 'eyeOff' : 'eye'} size={18} color={colors.muted} />
          </Pressable>
        </View>
      ) : webInputType && Platform.OS === 'web' ? (
        <View style={styles.pickerInputWrap}>
          {input}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={webInputType === 'date' ? 'Open calendar' : 'Open clock'}
            onPress={openDateTimePicker}
            hitSlop={8}
            style={styles.inputPickerButton}
          >
            <Icon name={webInputType === 'date' ? 'calendar' : 'clock'} size={18} color={colors.muted} />
          </Pressable>
        </View>
      ) : input}
    </View>
  );
}

export function SelectField({
  label,
  required = false,
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  allowCustom = false,
  customPlaceholder = 'Type a custom value',
  formatOption,
  style,
}: {
  label: string;
  required?: boolean;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  placeholder?: string;
  allowCustom?: boolean;
  customPlaceholder?: string;
  formatOption?: (option: string) => string;
  style?: StyleProp<ViewStyle>;
}) {
  const [open, setOpen] = React.useState(false);
  const displayOption = (option: string) => (formatOption ? formatOption(option) : option);

  return (
    <View style={[styles.field, style, open ? styles.selectFieldOpen : null]}>
      {label ? (
        <Text style={styles.fieldLabel}>
          {label}{required ? <Text style={styles.requiredMark}> *</Text> : null}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((current) => !current)}
        style={[styles.selectTrigger, open ? styles.selectTriggerOpen : null]}
      >
        <Text style={[styles.selectValue, !value ? styles.selectPlaceholder : null]}>
          {value ? displayOption(value) : placeholder}
        </Text>
        <Text style={styles.selectChevron}>{open ? '⌃' : '⌄'}</Text>
      </Pressable>
      {open ? (
        <View style={styles.selectOptions}>
          {allowCustom ? (
            <TextInput
              accessibilityLabel={customPlaceholder}
              value={options.includes(value) ? '' : value}
              onChangeText={onChange}
              onSubmitEditing={() => setOpen(false)}
              placeholder={customPlaceholder}
              placeholderTextColor={colors.subtle}
              returnKeyType="done"
              style={styles.selectCustomInput}
            />
          ) : null}
          {options.map((option, index) => (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: value === option }}
              onPress={() => {
                onChange(option);
                setOpen(false);
              }}
              style={[
                styles.selectOption,
                index === options.length - 1 ? styles.selectOptionLast : null,
                value === option ? styles.selectOptionActive : null,
              ]}
            >
              <Text style={[styles.selectOptionText, value === option ? styles.selectOptionTextActive : null]}>
                {displayOption(option)}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function ToggleSwitch({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={[
        styles.toggleTrack,
        { backgroundColor: value ? colors.emerald : '#cbd3e1' },
      ]}
    >
      <View style={[styles.toggleThumb, { transform: [{ translateX: value ? 18 : 0 }] }]} />
    </Pressable>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  right,
}: {
  eyebrow?: string;
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={{ flex: 1 }}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

export function StatCard({
  icon,
  tone,
  label,
  value,
  hint,
  style,
}: {
  icon: IconName;
  tone: 'purple' | 'teal' | 'amber' | 'rose';
  label: string;
  value: string | number;
  hint: string;
  style?: StyleProp<ViewStyle>;
}) {
  const t = {
    purple: { bg: colors.lavender, color: colors.purple },
    teal: { bg: colors.emeraldSoft, color: colors.emeraldInk },
    amber: { bg: colors.amberSoft, color: colors.amber },
    rose: { bg: colors.roseSoft, color: colors.rose },
  }[tone];

  return (
    <View style={[styles.statCard, style]}>
      <View style={[styles.statIconBox, { backgroundColor: t.bg }]}>
        <Icon name={icon} size={19} color={t.color} />
      </View>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statHint}>{hint}</Text>
    </View>
  );
}

export function NoticeBox({ text }: { text: string }) {
  return (
    <View style={styles.notice}>
      <Text style={styles.noticeText}>{text}</Text>
    </View>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>{text}</Text>
    </View>
  );
}

interface ModalSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function ModalSheet({ visible, title, onClose, children, footer }: ModalSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={[styles.modalCard, footer ? styles.modalCardWithFooter : null]} onPress={() => {}}>
          <View style={styles.modalHead}>
            <Text style={styles.modalTitle}>{title}</Text>
            <Pressable onPress={onClose} style={styles.modalClose}>
              <Icon name="close" size={18} color={colors.white} />
            </Pressable>
          </View>
          <View style={styles.modalContentWrap}>
            <ScrollView style={footer ? styles.modalBodyWithFooter : { maxHeight: 520 }} showsVerticalScrollIndicator={false}>
              {children}
            </ScrollView>
            {footer ? <View style={styles.modalFooter}>{footer}</View> : null}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function QrCodeGraphic({ value, size = 152 }: { value: string; size?: number }) {
  return (
    <View style={styles.qrFrame}>
      <QRCode value={value || 'idyee://empty'} size={size} color={colors.ink} backgroundColor={colors.surface} />
    </View>
  );
}

export function ToastBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <View pointerEvents="none" style={styles.toastWrap}>
      <View style={styles.toast}>
        <Text style={styles.toastText}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnText: {
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: '#dce7f5',
    padding: 18,
    ...cardShadow,
  },
  pill: {
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  field: {
    marginVertical: 6,
    gap: 5,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#354f6e',
  },
  requiredMark: {
    color: '#d93025',
    fontWeight: '800',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.ink,
  },
  secureInput: {
    paddingRight: 44,
  },
  pickerInputWrap: {
    position: 'relative',
  },
  inputPickerButton: {
    position: 'absolute',
    top: 0,
    right: 2,
    bottom: 0,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secureInputWrap: {
    position: 'relative',
  },
  passwordToggle: {
    position: 'absolute',
    top: 0,
    right: 2,
    bottom: 0,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectTrigger: {
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectFieldOpen: {
    zIndex: 10,
    elevation: 4,
  },
  selectTriggerOpen: {
    borderColor: colors.purpleMid,
  },
  selectValue: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    color: colors.ink,
  },
  selectPlaceholder: {
    color: colors.subtle,
  },
  selectChevron: {
    fontSize: 16,
    lineHeight: 18,
    color: colors.muted,
    marginLeft: 10,
  },
  selectOptions: {
    marginTop: 7,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    elevation: 4,
  },
  selectOption: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    minHeight: 36,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  selectOptionLast: {
    borderBottomWidth: 0,
  },
  selectOptionActive: {
    backgroundColor: colors.lavender,
  },
  selectOptionText: {
    fontSize: 14,
    color: colors.ink,
  },
  selectOptionTextActive: {
    color: colors.purple,
    fontWeight: '700',
  },
  selectCustomInput: {
    minHeight: 40,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.ink,
  },
  toggleTrack: {
    width: 42,
    height: 24,
    borderRadius: 99,
    padding: 3,
    justifyContent: 'center',
  },
  toggleThumb: {
    width: 18,
    height: 18,
    borderRadius: 99,
    backgroundColor: colors.surface,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  eyebrow: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: colors.subtle,
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.navy,
  },
  statCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#eeecf5',
    padding: 15,
    ...cardShadow,
  },
  statIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 11.5,
    color: colors.muted,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.purple,
    marginVertical: 2,
  },
  statHint: {
    fontSize: 10,
    color: colors.subtle,
  },
  notice: {
    backgroundColor: '#eaf2fc',
    borderColor: '#cfe0f5',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 12,
    marginVertical: 10,
  },
  noticeText: {
    color: '#114a96',
    fontSize: 12,
    lineHeight: 17,
  },
  empty: {
    paddingVertical: 26,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 24, 48, 0.56)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#cfe0f4',
    overflow: 'hidden',
    ...cardShadow,
  },
  modalContentWrap: {
    padding: 20,
    flexShrink: 1,
  },
  modalCardWithFooter: {
    maxHeight: '92%',
  },
  modalBodyWithFooter: {
    flexShrink: 1,
    maxHeight: 520,
  },
  modalFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginTop: 12,
    paddingTop: 4,
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#072748',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.white,
    flex: 1,
  },
  modalClose: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrFrame: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    alignSelf: 'center',
    ...cardShadow,
  },
  toastWrap: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 999,
  },
  toast: {
    backgroundColor: colors.navy,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 11,
    ...cardShadow,
  },
  toastText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 13,
  },
});
