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

export default function OtpVerifyScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const [otp, setOtp] = useState('');

  const mutation = useMutation({
    mutationFn: () => authService.verifyOtp({ email: email!, otp }),
    onSuccess: (data: any) => {
      router.push({
        pathname: '/(auth)/reset-password',
        params: { resetToken: data.resetToken },
      });
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Invalid or expired OTP.');
    },
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <ThemedText variant="title" color="primary" style={styles.title}>
          Verify OTP
        </ThemedText>
        <ThemedText color="muted" style={styles.subtitle}>
          Enter the code sent to {email}
        </ThemedText>

        <Input
          value={otp}
          onChangeText={setOtp}
          placeholder="Enter 6-digit code"
          keyboardType="number-pad"
          maxLength={6}
          style={styles.input}
        />

        <Button title="Verify" onPress={() => mutation.mutate()} loading={mutation.isPending} disabled={otp.length < 4} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: Spacing.xl, justifyContent: 'center' },
  title: { textAlign: 'center', marginBottom: Spacing.sm },
  subtitle: { textAlign: 'center', marginBottom: Spacing.xxl },
  input: { marginBottom: Spacing.xl, textAlign: 'center', fontSize: 24, letterSpacing: 8 },
});
