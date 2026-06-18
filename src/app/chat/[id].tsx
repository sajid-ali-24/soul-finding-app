import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '@/components/ui/Avatar';
import { ThemedText } from '@/components/ui/ThemedText';
import { MessageBubble } from '@/components/messages/MessageBubble';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/providers/auth-provider';
import { useSocket } from '@/providers/socket-provider';
import { chatService } from '@/modules/chat.service';
import type { Conversation, Message } from '@/types/chat';
import { Radius, Spacing } from '@/constants/theme';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { user } = useAuth();
  const { onReceiveMessage, sendMessage: socketSend, onlineUsers } = useSocket();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const POPULAR_EMOJIS = ['❤️', '✨', '🙏', '😊', '🔥', '😂', '🙌', '🤩', '👍', '💯', '🌱', '🧘'];

  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations'],
    queryFn: chatService.getConversations,
  });

  const conversation = (conversations as Conversation[]).find((c) => c.id === id);

  const { data: msgResponse, isLoading, fetchNextPage, hasNextPage } = useInfiniteQuery({
    queryKey: ['messages', id],
    queryFn: ({ pageParam = 0 }) => chatService.getMessages(id!, pageParam),
    getNextPageParam: (lastPage: any) => (lastPage?.hasMore ? lastPage.nextSkip : undefined),
    initialPageParam: 0,
    enabled: !!id,
  });

  const messages = (msgResponse?.pages || []).flatMap((p: any) => p?.data || []).reverse() as Message[];

  const otherMember = conversation?.conversation_member?.find((m) => m.user_id !== user?.id);
  const displayName = conversation?.type === 'group'
    ? conversation.name
    : otherMember?.users?.fullname || 'Chat';
  const otherUserId = otherMember?.user_id;

  useEffect(() => {
    const cleanup = onReceiveMessage((payload) => {
      if (payload.conversationId === id) {
        queryClient.invalidateQueries({ queryKey: ['messages', id] });
        queryClient.invalidateQueries({ queryKey: ['conversations'] });
      }
    });
    return cleanup;
  }, [id, onReceiveMessage, queryClient]);

  const handleSend = async () => {
    if (!text.trim() || !user || !id) return;
    const messageText = text.trim();
    setText('');

    try {
      await chatService.sendMessage(id, messageText);
      if (otherUserId) {
        socketSend({
          senderId: user.id,
          senderName: user.fullname,
          senderAvatar: user.avatar_url,
          recipientId: otherUserId,
          message: messageText,
          conversationId: id,
        });
      }
      queryClient.invalidateQueries({ queryKey: ['messages', id] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    } catch {
      setText(messageText);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <Avatar
          uri={otherMember?.users?.avatar_url}
          name={displayName}
          size={36}
          showOnline={otherUserId ? onlineUsers.has(otherUserId) : false}
        />
        <View style={styles.headerInfo}>
          <ThemedText style={styles.headerName}>{displayName}</ThemedText>
          {isTyping && (
            <ThemedText variant="caption" color="muted">
              typing...
            </ThemedText>
          )}
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {isLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messages}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
            onEndReached={() => hasNextPage && fetchNextPage()}
            renderItem={({ item }) => (
              <MessageBubble message={item} isOwn={item.sender_id === user?.id} />
            )}
            ListEmptyComponent={
              <ThemedText color="muted" style={styles.empty}>
                Begin your soul connection with a message.
              </ThemedText>
            }
          />
        )}

        {showEmojis && (
          <View style={[styles.emojiPanel, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
            {POPULAR_EMOJIS.map((emoji) => (
              <Pressable
                key={emoji}
                onPress={() => setText((prev) => prev + emoji)}
                style={styles.emojiButton}
              >
                <ThemedText style={styles.emojiText}>{emoji}</ThemedText>
              </Pressable>
            ))}
          </View>
        )}

        <View style={[styles.inputBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <Pressable
            onPress={() => setShowEmojis(!showEmojis)}
            style={styles.smileBtn}
            hitSlop={8}
          >
            <Ionicons
              name={showEmojis ? "happy" : "happy-outline"}
              size={24}
              color={showEmojis ? colors.primary : colors.mutedForeground}
            />
          </Pressable>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor={colors.placeholder}
            style={[styles.input, { color: colors.foreground, backgroundColor: colors.muted }]}
            multiline
          />
          <Pressable
            onPress={handleSend}
            disabled={!text.trim()}
            style={[styles.sendBtn, { backgroundColor: colors.primary, opacity: text.trim() ? 1 : 0.5 }]}
          >
            <Ionicons name="send" size={18} color="#fff" />
          </Pressable>
        </View>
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
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerInfo: { flex: 1 },
  headerName: { fontWeight: '700', fontSize: 16 },
  messages: { paddingVertical: Spacing.md, flexGrow: 1 },
  empty: { textAlign: 'center', marginTop: 60, fontStyle: 'italic' },
  emojiPanel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  emojiButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 22,
  },
  smileBtn: {
    padding: Spacing.xs,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    maxHeight: 100,
    fontSize: 15,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
