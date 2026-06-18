import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  TextInput,
  View,
  Alert,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '@/components/layout/AppHeader';
import { ThemedText } from '@/components/ui/ThemedText';
import { ConversationItem } from '@/components/messages/ConversationItem';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/providers/auth-provider';
import { useSocket } from '@/providers/socket-provider';
import { chatService } from '@/modules/chat.service';
import type { Conversation } from '@/types/chat';
import { Radius, Spacing } from '@/constants/theme';

type TabFilter = 'all' | 'direct' | 'circles';

export default function MessagesScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<TabFilter>('all');

  const { data: conversations = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['conversations'],
    queryFn: chatService.getConversations,
    enabled: !!user?.id,
  });

  const handleDeleteConversation = (conversationId: string) => {
    Alert.alert(
      'Leave Conversation',
      'Are you sure you want to leave this conversation? You will no longer see it in your inbox.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: async () => {
            try {
              await chatService.deleteConversation(conversationId);
              refetch();
            } catch (err) {
              Alert.alert('Error', 'Failed to leave the conversation.');
            }
          },
        },
      ]
    );
  };

  const filtered = useMemo(() => {
    let list = conversations as Conversation[];
    if (filter === 'direct') list = list.filter((c) => c.type === 'private');
    if (filter === 'circles') list = list.filter((c) => c.type === 'group');
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) => {
        const other = c.conversation_member?.find((m) => m.user_id !== user?.id);
        const name = c.type === 'group' ? c.name : other?.users?.fullname || '';
        return name.toLowerCase().includes(q) || c.last_message?.toLowerCase().includes(q);
      });
    }
    return list;
  }, [conversations, filter, search, user?.id]);

  const getOtherUserId = (conv: Conversation) => {
    const other = conv.conversation_member?.find((m) => m.user_id !== user?.id);
    return other?.user_id;
  };

  const filters: { key: TabFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'direct', label: 'Direct' },
    { key: 'circles', label: 'Circles' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader />
      <View style={styles.header}>
        <ThemedText variant="title">Soul Connections</ThemedText>
        <ThemedText color="muted">Listen with the ear of your heart.</ThemedText>
      </View>

      <View style={[styles.searchBar, { backgroundColor: colors.muted }]}>
        <Ionicons name="search" size={18} color={colors.mutedForeground} />
        <TextInput
          placeholder="Search conversations..."
          placeholderTextColor={colors.placeholder}
          value={search}
          onChangeText={setSearch}
          style={[styles.searchInput, { color: colors.foreground }]}
        />
      </View>

      <View style={styles.filterRow}>
        {filters.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[
              styles.chip,
              {
                backgroundColor: filter === f.key ? colors.primary : colors.muted,
              },
            ]}
          >
            <ThemedText
              variant="caption"
              style={{ color: filter === f.key ? '#fff' : colors.mutedForeground, fontWeight: '600' }}
            >
              {f.label}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        renderItem={({ item }) => (
          <ConversationItem
            conversation={item}
            isOnline={getOtherUserId(item) ? onlineUsers.has(getOtherUserId(item)!) : false}
            onPress={() => router.push(`/chat/${item.id}`)}
            onLongPress={() => handleDeleteConversation(item.id)}
          />
        )}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
          ) : (
            <ThemedText color="muted" style={styles.empty}>
              No conversations yet. Start a soul connection.
            </ThemedText>
          )
        }
        ItemSeparatorComponent={() => (
          <View style={[styles.separator, { backgroundColor: colors.border }]} />
        )}
      />

      <View style={styles.quote}>
        <ThemedText color="muted" style={styles.quoteText}>
          "Words are a pretext. It is the inner bond that draws one person to another, not words."
        </ThemedText>
      </View>

      <Pressable
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/new-conversation')}
      >
        <Ionicons name="create-outline" size={24} color="#fff" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: Spacing.sm },
  filterRow: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm },
  chip: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.full },
  list: { paddingHorizontal: Spacing.sm, paddingBottom: 120 },
  separator: { height: StyleSheet.hairlineWidth, marginHorizontal: Spacing.lg },
  empty: { textAlign: 'center', marginTop: 40, fontStyle: 'italic', paddingHorizontal: Spacing.xl },
  quote: { position: 'absolute', bottom: 80, left: 0, right: 70, paddingHorizontal: Spacing.xl },
  quoteText: { textAlign: 'center', fontStyle: 'italic', fontSize: 12, lineHeight: 18 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
