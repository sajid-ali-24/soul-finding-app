import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/ui/ThemedText';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/use-theme';
import { authService } from '@/modules/auth.service';
import { Spacing } from '@/constants/theme';

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [email, setEmail] = useState('');

  const mutation = useMutation({
    mutationFn: () => authService.forgotPassword({ identifier: email }),
    onSuccess: () => {
      router.push({ pathname: '/(auth)/otp-verify', params: { email } });
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Account not found.');
    },
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <View style={styles.content}>
          <View style={[styles.icon, { backgroundColor: colors.muted }]}>
            <Ionicons name="mail-outline" size={32} color={colors.primary} />
          </View>
          <ThemedText variant="title" color="primary" style={styles.title}>
            Forgot Password
          </ThemedText>
          <ThemedText color="muted" style={styles.subtitle}>
            Enter the email associated with your account and we'll send you a reset code.
          </ThemedText>

          <Input
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email address"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <Button title="Send Reset Code" onPress={() => mutation.mutate()} loading={mutation.isPending} />
          <Button title="Back to Login" variant="ghost" onPress={() => router.back()} style={styles.back} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: { flex: 1, padding: Spacing.xl, justifyContent: 'center' },
  icon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: Spacing.xl },
  title: { textAlign: 'center', marginBottom: Spacing.sm },
  subtitle: { textAlign: 'center', marginBottom: Spacing.xxl, lineHeight: 22 },
  input: { marginBottom: Spacing.xl },
  back: { marginTop: Spacing.md },
});
