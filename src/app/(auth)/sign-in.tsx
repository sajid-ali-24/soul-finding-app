import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/ui/ThemedText';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/providers/auth-provider';
import { authService } from '@/modules/auth.service';
import { Spacing } from '@/constants/theme';

export default function SignInScreen() {
  const { colors } = useTheme();
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const mutation = useMutation({
    mutationFn: () => authService.signIn({ email, password }),
    onSuccess: async (data: any) => {
      await login(data.user, data.token);
      await AsyncStorage.setItem('has_account_before', 'true');
      router.replace('/(tabs)');
    },
    onError: (error: any) => {
      Alert.alert('Sign In Failed', error.response?.data?.message || 'Invalid credentials.');
    },
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <ThemedText style={styles.logoText}>SF</ThemedText>
          </View>
          <ThemedText variant="title" color="primary" style={styles.title}>
            Welcome Back
          </ThemedText>
          <ThemedText color="muted" style={styles.subtitle}>
            Sign in to continue your journey.
          </ThemedText>

          <View style={styles.form}>
            <ThemedText style={styles.label}>Email Address</ThemedText>
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.field}
            />
            <View style={styles.passwordRow}>
              <ThemedText style={styles.label}>Password</ThemedText>
              <Link href="/(auth)/forgot-password" asChild>
                <Pressable>
                  <ThemedText variant="caption" color="primary">
                    Forgot password?
                  </ThemedText>
                </Pressable>
              </Link>
            </View>
            <Input
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry
              style={styles.field}
            />
          </View>

          <Button
            title="Sign In"
            onPress={() => mutation.mutate()}
            loading={mutation.isPending}
            style={styles.submit}
          />

          <ThemedText color="muted" style={styles.footer}>
            Don't have an account?{' '}
            <Link href="/(auth)/sign-up" asChild>
              <ThemedText color="primary">Sign Up</ThemedText>
            </Link>
          </ThemedText>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: Spacing.xl, paddingTop: Spacing.xxxl },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  logoText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  title: { marginBottom: Spacing.sm },
  subtitle: { marginBottom: Spacing.xxl },
  form: { gap: Spacing.sm, marginBottom: Spacing.xl },
  label: { fontWeight: '600', fontSize: 14, marginTop: Spacing.sm },
  field: { marginTop: 4 },
  passwordRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.sm },
  submit: { marginBottom: Spacing.xl },
  footer: { textAlign: 'center' },
});
