import { ActivityIndicator, StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '@/hooks/use-theme';
import { Radius } from '@/constants/theme';

interface CardProps extends ViewProps {
  loading?: boolean;
}

export function Card({ style, children, loading, ...props }: CardProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        style,
      ]}
      {...props}
    >
      {loading ? <ActivityIndicator color={colors.primary} /> : children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
