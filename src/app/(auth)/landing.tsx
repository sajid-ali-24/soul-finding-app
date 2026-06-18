import { useEffect, useState } from 'react';
import { Image, ImageBackground, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/ui/ThemedText';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/use-theme';
import { Spacing, Radius } from '@/constants/theme';

export default function LandingScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const handleGetStarted = async () => {
    try {
      const hasAccount = await AsyncStorage.getItem('has_account_before');
      if (hasAccount === 'true') {
        router.push('/(auth)/sign-in');
      } else {
        router.push('/(auth)/sign-up');
      }
    } catch {
      router.push('/(auth)/sign-up');
    }
  };

  return (
    <ImageBackground
      source={require('../../../assets/images/auth_sign_in_bg.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={[styles.overlay, { backgroundColor: 'rgba(10, 10, 10, 0.75)' }]}>
        <SafeAreaView style={styles.safeContainer}>
          <View style={styles.topSection}>
            <Image
              source={require('../../../assets/images/logo-glow.png')}
              style={styles.logo}
              resizeMode="contain"
            />
            <ThemedText variant="title" style={styles.title}>
              Soul Finding
            </ThemedText>
            <View style={[styles.divider, { backgroundColor: colors.primary }]} />
            <ThemedText style={styles.tagline}>
              "Listen with the ear of your heart. Share reflections. Connect with souls on the path."
            </ThemedText>
          </View>

          <View style={styles.bottomSection}>
            <Button
              title="Get Started"
              onPress={handleGetStarted}
              style={[styles.button, { backgroundColor: colors.primary }]}
              textStyle={{ color: colors.primaryForeground, fontWeight: '700', fontSize: 18 }}
            />
          </View>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  safeContainer: {
    flex: 1,
    justifyContent: 'space-between',
    padding: Spacing.xl,
  },
  topSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Spacing.xxxl,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1,
    textAlign: 'center',
  },
  divider: {
    width: 60,
    height: 3,
    borderRadius: 2,
    marginVertical: Spacing.lg,
  },
  tagline: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 28,
    fontStyle: 'italic',
    paddingHorizontal: Spacing.md,
  },
  bottomSection: {
    width: '100%',
    paddingBottom: Spacing.xl,
  },
  button: {
    width: '100%',
    height: 54,
    borderRadius: Radius.lg,
  },
});
