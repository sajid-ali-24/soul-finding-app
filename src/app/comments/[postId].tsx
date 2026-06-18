import { useState, useRef } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/ui/ThemedText';
import { Avatar } from '@/components/ui/Avatar';
import { PostCard } from '@/components/feed/PostCard';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/providers/auth-provider';
import { commentService } from '@/modules/comment.service';
import { postService } from '@/modules/post.service';
import { formatTimeAgo } from '@/lib/formatting';
import { Radius, Spacing } from '@/constants/theme';
import type { Post } from '@/types/post';

export default function CommentsScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const { colors } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const flatListRef = useRef<FlatList>(null);

  // Fetch all posts to find the specific parent post (or fetch posts query is cached)
  const { data: postsData } = useQuery({
    queryKey: ['posts'],
    queryFn: postService.getPosts,
  });

  const posts = ((postsData as any)?.data || []) as Post[];
  const parentPost = posts.find((p) => p.id === postId);

  // Fetch comments for this specific post
  const { data: commentsResponse, isLoading, refetch } = useQuery({
    queryKey: ['comments', postId],
    queryFn: () => commentService.getComments(postId!),
    enabled: !!postId,
  });

  const comments = ((commentsResponse as any)?.data || []) as any[];

  const commentMutation = useMutation({
    mutationFn: () => commentService.createComment({ targetId: postId!, content: text }),
    onSuccess: () => {
      setText('');
      refetch();
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['author-posts'] });
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    },
    onError: () => {
      Alert.alert('Error', 'Failed to share reflection.');
    },
  });

  const handleSend = () => {
    if (!text.trim() || commentMutation.isPending) return;
    commentMutation.mutate();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <ThemedText variant="subtitle" style={{ fontWeight: '700' }}>
          Reflections
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={comments}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            parentPost ? (
              <View style={styles.parentPostContainer}>
                <PostCard post={parentPost} />
                <ThemedText variant="label" color="muted" style={styles.dividerLabel}>
                  Community Reflections
                </ThemedText>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <View style={[styles.commentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Pressable
                onPress={() => item.users?.username && router.push(`/users/${item.users.username}` as any)}
                style={styles.commentHeader}
              >
                <Avatar uri={item.users?.avatar_url} name={item.users?.fullname || 'Soul'} size={32} />
                <View style={{ flex: 1 }}>
                  <ThemedText style={{ fontWeight: '700', fontSize: 13 }}>{item.users?.fullname}</ThemedText>
                  <ThemedText variant="caption" color="muted" style={{ fontSize: 11 }}>
                    {formatTimeAgo(item.created_at)}
                  </ThemedText>
                </View>
              </Pressable>
              <ThemedText style={styles.commentContent}>{item.content}</ThemedText>
            </View>
          )}
          ListEmptyComponent={
            isLoading ? (
              <ActivityIndicator color={colors.primary} style={{ marginTop: 20 }} />
            ) : (
              <ThemedText color="muted" style={styles.empty}>
                No reflections shared yet. Start the conversation.
              </ThemedText>
            )
          }
        />

        <View style={[styles.inputBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Write a reflection..."
            placeholderTextColor={colors.placeholder}
            style={[styles.input, { color: colors.foreground, backgroundColor: colors.muted }]}
            multiline
          />
          <Pressable
            onPress={handleSend}
            disabled={!text.trim() || commentMutation.isPending}
            style={[styles.sendBtn, { backgroundColor: colors.primary, opacity: text.trim() ? 1 : 0.5 }]}
          >
            {commentMutation.isPending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={16} color="#fff" />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  list: { padding: Spacing.lg, paddingBottom: 40 },
  parentPostContainer: { marginBottom: Spacing.xl },
  dividerLabel: { marginTop: Spacing.md, marginBottom: Spacing.sm },
  commentCard: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  commentContent: {
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 40,
  },
  empty: {
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.md,
    gap: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    maxHeight: 100,
    fontSize: 14,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
