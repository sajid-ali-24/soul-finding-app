import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/ui/ThemedText';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { useTheme } from '@/hooks/use-theme';
import { followService } from '@/modules/follow.service';
import { chatService } from '@/modules/chat.service';
import type { User } from '@/types/user';
import { Radius, Spacing } from '@/constants/theme';

export default function NewConversationScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [groupName, setGroupName] = useState('');
  const [mode, setMode] = useState<'direct' | 'circle'>('direct');

  const { data: suggestions = [], isLoading } = useQuery({
    queryKey: ['suggestions'],
    queryFn: followService.getSuggestions,
  });

  const startChatMutation = useMutation({
    mutationFn: (userId: string) => chatService.startConversation(userId),
    onSuccess: (response: any) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      const convId = response?.data?.id;
      if (convId) {
        router.replace(`/chat/${convId}`);
      } else {
        router.back();
      }
    },
    onError: () => Alert.alert('Error', 'Could not start conversation.'),
  });

  const createGroupMutation = useMutation({
    mutationFn: () =>
      chatService.createGroupConversation({
        name: groupName,
        memberIds: (suggestions as User[]).slice(0, 3).map((u) => u.id),
      }),
    onSuccess: (response: any) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      const convId = response?.data?.id;
      if (convId) router.replace(`/chat/${convId}`);
      else router.back();
    },
    onError: () => Alert.alert('Error', 'Could not create circle.'),
  });

  const users = (Array.isArray(suggestions) ? suggestions : []) as User[];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={colors.foreground} />
        </Pressable>
        <ThemedText variant="title" style={{ fontSize: 20 }}>
          New Connection
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.modeRow}>
        <Pressable
          onPress={() => setMode('direct')}
          style={[styles.modeChip, { backgroundColor: mode === 'direct' ? colors.primary : colors.muted }]}
        >
          <ThemedText style={{ color: mode === 'direct' ? '#fff' : colors.mutedForeground, fontWeight: '600' }}>
            Direct Message
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setMode('circle')}
          style={[styles.modeChip, { backgroundColor: mode === 'circle' ? colors.primary : colors.muted }]}
        >
          <ThemedText style={{ color: mode === 'circle' ? '#fff' : colors.mutedForeground, fontWeight: '600' }}>
            Soul Circle
          </ThemedText>
        </Pressable>
      </View>

      {mode === 'circle' && (
        <View style={styles.groupForm}>
          <ThemedText style={styles.label}>Circle Name</ThemedText>
          <Input
            value={groupName}
            onChangeText={setGroupName}
            placeholder="Name your soul circle..."
            style={{ marginBottom: Spacing.md }}
          />
          <Button
            title="Create Circle"
            onPress={() => createGroupMutation.mutate()}
            loading={createGroupMutation.isPending}
            disabled={!groupName.trim()}
          />
        </View>
      )}

      <ThemedText variant="label" color="muted" style={styles.sectionLabel}>
        Suggested Souls
      </ThemedText>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.userRow, { borderColor: colors.border }]}
              onPress={() => mode === 'direct' && startChatMutation.mutate(item.id)}
              disabled={startChatMutation.isPending}
            >
              <Avatar uri={item.avatar_url} name={item.fullname} size={44} />
              <View style={styles.userInfo}>
                <ThemedText style={{ fontWeight: '700' }}>{item.fullname}</ThemedText>
                <ThemedText variant="caption" color="muted">
                  @{item.username}
                </ThemedText>
              </View>
              {mode === 'direct' && (
                <Ionicons name="chatbubble-outline" size={20} color={colors.primary} />
              )}
            </Pressable>
          )}
          ListEmptyComponent={
            <ThemedText color="muted" style={styles.empty}>
              No suggestions available. Follow more souls to connect.
            </ThemedText>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  modeRow: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  modeChip: { flex: 1, paddingVertical: Spacing.md, borderRadius: Radius.full, alignItems: 'center' },
  groupForm: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg },
  label: { fontWeight: '600', marginBottom: 4 },
  sectionLabel: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm },
  list: { padding: Spacing.lg },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  userInfo: { flex: 1 },
  empty: { textAlign: 'center', fontStyle: 'italic', marginTop: 20 },
});
