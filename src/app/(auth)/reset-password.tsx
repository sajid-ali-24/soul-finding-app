import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/ui/ThemedText';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/use-theme';
import { authService } from '@/modules/auth.service';
import { Spacing } from '@/constants/theme';

export default function ResetPasswordScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { resetToken } = useLocalSearchParams<{ resetToken: string }>();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const mutation = useMutation({
    mutationFn: () => authService.resetPassword({ resetToken: resetToken!, password }),
    onSuccess: () => {
      Alert.alert('Success', 'Password reset successfully!');
      router.replace('/(auth)/sign-in');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Failed to reset password.');
    },
  });

  const handleSubmit = () => {
    if (password !== confirm) {
      Alert.alert('Error', "Passwords don't match.");
      return;
    }
    mutation.mutate();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <ThemedText variant="title" color="primary" style={styles.title}>
          Reset Password
        </ThemedText>
        <ThemedText color="muted" style={styles.subtitle}>
          Create a new password for your account.
        </ThemedText>

        <ThemedText style={styles.label}>New Password</ThemedText>
        <Input value={password} onChangeText={setPassword} secureTextEntry placeholder="New password" style={styles.input} />

        <ThemedText style={styles.label}>Confirm Password</ThemedText>
        <Input value={confirm} onChangeText={setConfirm} secureTextEntry placeholder="Confirm password" style={styles.input} />

        <Button title="Reset Password" onPress={handleSubmit} loading={mutation.isPending} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: Spacing.xl, justifyContent: 'center' },
  title: { textAlign: 'center', marginBottom: Spacing.sm },
  subtitle: { textAlign: 'center', marginBottom: Spacing.xxl },
  label: { fontWeight: '600', marginBottom: 4 },
  input: { marginBottom: Spacing.lg },
});
