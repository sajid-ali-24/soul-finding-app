import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import { authService } from '@/modules/auth.service';
import { Spacing } from '@/constants/theme';

export default function SignUpScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [form, setForm] = useState({
    fullname: '',
    username: '',
    phone_number: '',
    email: '',
    password: '',
    confirm_password: '',
  });

  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const mutation = useMutation({
    mutationFn: () => authService.signUp(form),
    onSuccess: async () => {
      Alert.alert('Success', 'Account created! Please sign in.');
      await AsyncStorage.setItem('has_account_before', 'true');
      router.replace('/(auth)/sign-in');
    },
    onError: (error: any) => {
      Alert.alert('Sign Up Failed', error.response?.data?.message || 'Please try again.');
    },
  });

  const handleSubmit = () => {
    if (form.password !== form.confirm_password) {
      Alert.alert('Error', "Passwords don't match.");
      return;
    }
    if (form.password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters.');
      return;
    }
    mutation.mutate();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ThemedText variant="title" color="primary" style={styles.title}>
            Create Your Account
          </ThemedText>
          <ThemedText color="muted" style={styles.subtitle}>
            Join Soul Finding and start your journey.
          </ThemedText>

          {[
            { key: 'fullname', label: 'Full Name', placeholder: 'Enter your full name' },
            { key: 'username', label: 'Username', placeholder: 'Choose a username' },
            { key: 'phone_number', label: 'Phone Number', placeholder: 'Enter your phone number', keyboard: 'phone-pad' as const },
            { key: 'email', label: 'Email Address', placeholder: 'Enter your email', keyboard: 'email-address' as const },
            { key: 'password', label: 'Password', placeholder: 'Create a password', secure: true },
            { key: 'confirm_password', label: 'Confirm Password', placeholder: 'Confirm your password', secure: true },
          ].map((field) => (
            <View key={field.key} style={styles.fieldGroup}>
              <ThemedText style={styles.label}>{field.label}</ThemedText>
              <Input
                value={form[field.key as keyof typeof form]}
                onChangeText={(v) => update(field.key, v)}
                placeholder={field.placeholder}
                keyboardType={field.keyboard}
                autoCapitalize={field.key === 'email' || field.key === 'username' ? 'none' : 'sentences'}
                secureTextEntry={field.secure}
              />
            </View>
          ))}

          <Button title="Sign Up" onPress={handleSubmit} loading={mutation.isPending} style={styles.submit} />

          <ThemedText color="muted" style={styles.footer}>
            Already have an account?{' '}
            <Link href="/(auth)/sign-in" asChild>
              <ThemedText color="primary">Sign In</ThemedText>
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
  content: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  title: { marginBottom: Spacing.sm },
  subtitle: { marginBottom: Spacing.xl },
  fieldGroup: { marginBottom: Spacing.md },
  label: { fontWeight: '600', fontSize: 14, marginBottom: 4 },
  submit: { marginTop: Spacing.lg, marginBottom: Spacing.xl },
  footer: { textAlign: 'center' },
});
