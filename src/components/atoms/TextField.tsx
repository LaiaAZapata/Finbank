import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { fonts, radius, useTheme } from '@/theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  icon?: IconName;
  prefix?: string;
}

/** React 19: `ref` arrives as a regular prop and is forwarded through `rest`. */
export function TextField({ label, error, hint, icon, prefix, style, ...rest }: TextFieldProps) {
  const t = useTheme();
  return (
    <View style={styles.wrap}>
      {label ? (
        <AppText variant="label" tone="muted">
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.box,
          { backgroundColor: t.surface, borderColor: error ? t.danger : t.border },
        ]}
      >
        {icon ? <Icon name={icon} size={20} color={t.textSubtle} /> : null}
        {prefix ? (
          <AppText variant="bodyStrong" tone="muted">
            {prefix}
          </AppText>
        ) : null}
        <TextInput
          placeholderTextColor={t.textSubtle}
          accessibilityLabel={label ?? rest.placeholder}
          accessibilityHint={error ?? hint}
          style={[styles.input, { color: t.text }, style]}
          {...rest}
        />
      </View>
      {error ? (
        <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" tone="subtle">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  box: {
    minHeight: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: { flex: 1, fontFamily: fonts.medium, fontSize: 15, paddingVertical: 12 },
});
