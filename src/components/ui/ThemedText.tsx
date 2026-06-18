import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '@/hooks/use-theme';

interface ThemedTextProps extends TextProps {
  variant?: 'title' | 'subtitle' | 'body' | 'caption' | 'label';
  color?: 'default' | 'muted' | 'primary';
  style?: TextStyle;
}

export function ThemedText({
  variant = 'body',
  color = 'default',
  style,
  ...props
}: ThemedTextProps) {
  const { colors } = useTheme();

  const colorMap = {
    default: colors.foreground,
    muted: colors.mutedForeground,
    primary: colors.primary,
  };

  return (
    <Text
      style={[
        styles[variant],
        { color: colorMap[color] },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 15, lineHeight: 22 },
  body: { fontSize: 15, lineHeight: 22 },
  caption: { fontSize: 12, lineHeight: 16 },
  label: { fontSize: 11, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
});
