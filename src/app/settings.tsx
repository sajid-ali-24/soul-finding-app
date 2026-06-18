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
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/ui/ThemedText';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/providers/auth-provider';
import { authService } from '@/modules/auth.service';
import { Spacing } from '@/constants/theme';

type SettingsTab = 'profile' | 'security';

export default function SettingsScreen() {
  const { colors } = useTheme();
  const { user, refreshUser, logout } = useAuth();
  const router = useRouter();
  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };
  const [tab, setTab] = useState<SettingsTab>('profile');
  const [fullname, setFullname] = useState(user?.fullname || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const profileMutation = useMutation({
    mutationFn: () => authService.updateProfile({ fullname, bio }),
    onSuccess: () => {
      refreshUser();
      Alert.alert('Success', 'Profile updated.');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Update failed.');
    },
  });

  const passwordMutation = useMutation({
    mutationFn: () => authService.changePassword({ oldPassword, newPassword }),
    onSuccess: () => {
      setOldPassword('');
      setNewPassword('');
      Alert.alert('Success', 'Password changed.');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.message || 'Password change failed.');
    },
  });

  const avatarMutation = useMutation({
    mutationFn: async () => {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      const formData = new FormData();
      formData.append('avatar', {
        uri: asset.uri,
        name: 'avatar.jpg',
        type: 'image/jpeg',
      } as any);
      return authService.uploadAvatar(formData);
    },
    onSuccess: () => {
      refreshUser();
      Alert.alert('Success', 'Avatar updated.');
    },
    onError: () => Alert.alert('Error', 'Avatar upload failed.'),
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <ThemedText variant="title" style={{ fontSize: 22 }}>
          Settings
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabs}>
        {(['profile', 'security'] as SettingsTab[]).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            style={[styles.tab, tab === t && { backgroundColor: colors.primary }]}
          >
            <ThemedText style={{ color: tab === t ? '#fff' : colors.mutedForeground, fontWeight: '600' }}>
              {t === 'profile' ? 'Profile' : 'Security'}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content}>
          {tab === 'profile' ? (
            <>
              <Pressable style={styles.avatarSection} onPress={() => avatarMutation.mutate()}>
                <Avatar uri={user?.avatar_url} name={user?.fullname || 'User'} size={80} />
                <ThemedText color="primary" style={{ marginTop: Spacing.sm }}>
                  Change Avatar
                </ThemedText>
              </Pressable>

              <ThemedText style={styles.label}>Full Name</ThemedText>
              <Input value={fullname} onChangeText={setFullname} style={styles.field} />

              <ThemedText style={styles.label}>Bio</ThemedText>
              <Input
                value={bio}
                onChangeText={setBio}
                multiline
                placeholder="Share a quote about your journey..."
                style={[styles.field, { minHeight: 80, textAlignVertical: 'top' }]}
              />

              <Button
                title="Save Profile"
                onPress={() => profileMutation.mutate()}
                loading={profileMutation.isPending}
              />
            </>
          ) : (
            <>
              <ThemedText style={styles.label}>Current Password</ThemedText>
              <Input value={oldPassword} onChangeText={setOldPassword} secureTextEntry style={styles.field} />

              <ThemedText style={styles.label}>New Password</ThemedText>
              <Input value={newPassword} onChangeText={setNewPassword} secureTextEntry style={styles.field} />

              <Button
                title="Change Password"
                onPress={() => passwordMutation.mutate()}
                loading={passwordMutation.isPending}
                disabled={!oldPassword || !newPassword}
              />
            </>
          )}
          <View style={[styles.logoutSection, { borderTopColor: colors.border }]}>
            <Button title="Sign Out" variant="outline" onPress={handleLogout} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  tabs: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  tab: { flex: 1, paddingVertical: Spacing.md, borderRadius: 12, alignItems: 'center' },
  content: { padding: Spacing.lg, gap: Spacing.sm },
  avatarSection: { alignItems: 'center', marginBottom: Spacing.xl },
  label: { fontWeight: '600', marginTop: Spacing.md, marginBottom: 4 },
  field: { marginBottom: Spacing.md },
  logoutSection: { marginTop: Spacing.xxl, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.xl },
});
