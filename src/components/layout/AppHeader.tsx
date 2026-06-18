import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/use-theme';
import { ThemedText } from '@/components/ui/ThemedText';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/providers/auth-provider';
import { Spacing } from '@/constants/theme';

export function AppHeader() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  return (
    <View style={[styles.header, { borderBottomColor: colors.border, backgroundColor: colors.background }]}>
      <ThemedText variant="subtitle" style={styles.logo}>
        Soul Finding
      </ThemedText>

      <Pressable onPress={() => router.push('/settings')}>
        <Avatar uri={user?.avatar_url} name={user?.fullname || 'User'} size={36} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  logo: {
    fontWeight: '700',
    fontSize: 18,
  },
});
