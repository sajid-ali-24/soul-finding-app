import { useState } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/providers/auth-provider';
import { reactService } from '@/modules/react.service';
import { commentService } from '@/modules/comment.service';
import { formatTimeAgo } from '@/lib/formatting';
import type { Post } from '@/types/post';
import { useRouter } from 'expo-router';
import { Radius, Spacing } from '@/constants/theme';

const REACTIONS = [
  { label: 'Love', emoji: '❤️', type: 'LOVE' },
  { label: 'Peace', emoji: '🤍', type: 'PEACE' },
  { label: 'Touched', emoji: '✨', type: 'TOUCHED' },
  { label: 'Healing', emoji: '🌿', type: 'HEAL' },
  { label: 'Powerful', emoji: '🔥', type: 'POWER' },
  { label: 'Deep', emoji: '🌙', type: 'DEEP' },
];

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [reflection, setReflection] = useState('');
  const [hasReacted, setHasReacted] = useState(!!post.hasReacted);
  const [userReaction, setUserReaction] = useState<string | null>(post.userReaction || null);
  const [showReactions, setShowReactions] = useState(false);

  const [isBookmarked, setIsBookmarked] = useState(false);

  const reactMutation = useMutation({
    mutationFn: (type: string) =>
      reactService.react({
        targetId: post.id,
        userId: user!.id,
        reactions: (post.reactions || 0) + (hasReacted ? 0 : 1),
        type,
      }),
    onSuccess: (_, type) => {
      setHasReacted(true);
      setUserReaction(type);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['author-posts'] });
    },
  });

  const unreactMutation = useMutation({
    mutationFn: () =>
      reactService.unreact({
        targetId: post.id,
        userId: user!.id,
        reactions: Math.max(0, (post.reactions || 0) - 1),
      }),
    onSuccess: () => {
      setHasReacted(false);
      setUserReaction(null);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['author-posts'] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: () => commentService.createComment({ targetId: post.id, content: reflection }),
    onSuccess: () => {
      setReflection('');
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const handleLike = () => {
    if (!user) return;
    if (hasReacted) unreactMutation.mutate();
    else reactMutation.mutate('LOVE');
  };

  const handleSelectReaction = (type: string) => {
    if (!user) return;
    reactMutation.mutate(type);
    setShowReactions(false);
  };

  const isTextBg = post.type === 'TEXT_GRADIENT' || (post.type === 'TEXT' && post.meta?.background);
  const bgColor = typeof post.meta?.background === 'string' && post.meta.background.startsWith('#')
    ? post.meta.background
    : colors.primary;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Pressable
          onPress={() => post.users?.username && router.push(`/users/${post.users.username}` as any)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, flex: 1 }}
        >
          <Avatar uri={post.users?.avatar_url} name={post.users?.fullname || 'User'} />
          <View style={styles.headerText}>
            <ThemedText style={styles.authorName}>{post.users?.fullname}</ThemedText>
            <ThemedText variant="caption" color="muted">
              {formatTimeAgo(post.created_at)}
            </ThemedText>
          </View>
        </Pressable>
      </View>

      {isTextBg ? (
        <View style={[styles.textPost, { backgroundColor: bgColor }]}>
          <ThemedText style={styles.quoteText}>{post.content}</ThemedText>
        </View>
      ) : (
        <>
          {post.meta?.images?.[0] && (
            <Image source={{ uri: post.meta.images[0] }} style={styles.postImage} />
          )}
          <ThemedText style={styles.content}>{post.content}</ThemedText>
        </>
      )}

      {showReactions && (
        <View style={[styles.reactionsBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {REACTIONS.map((r) => (
            <Pressable key={r.type} onPress={() => handleSelectReaction(r.type)} style={styles.reactionItem}>
              <ThemedText style={{ fontSize: 22 }}>{r.emoji}</ThemedText>
            </Pressable>
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <Pressable
          style={styles.actionBtn}
          onPress={handleLike}
          onLongPress={() => setShowReactions(true)}
          delayLongPress={200}
        >
          {hasReacted ? (
            <ThemedText style={{ fontSize: 18, marginRight: 2 }}>
              {REACTIONS.find((r) => r.type === userReaction)?.emoji || '❤️'}
            </ThemedText>
          ) : (
            <Ionicons name="heart-outline" size={20} color={colors.mutedForeground} />
          )}
          <ThemedText variant="caption" color="muted">
            {(post.reactions || 0).toLocaleString()}
          </ThemedText>
        </Pressable>

        <Pressable style={styles.actionBtn} onPress={() => router.push(`/comments/${post.id}` as any)}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.mutedForeground} />
          <ThemedText variant="caption" color="muted">
            {post.comments || 0}
          </ThemedText>
        </Pressable>

        <Pressable style={[styles.actionBtn, { opacity: 0.4 }]} disabled>
          <Ionicons name="share-social-outline" size={20} color={colors.mutedForeground} />
        </Pressable>

        <Pressable style={[styles.actionBtn, { marginLeft: 'auto' }]} onPress={() => setIsBookmarked(!isBookmarked)}>
          <Ionicons
            name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
            size={20}
            color={isBookmarked ? colors.primary : colors.mutedForeground}
          />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: Spacing.lg, padding: Spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.md },
  headerText: { flex: 1 },
  authorName: { fontWeight: '700', fontSize: 15 },
  content: { marginBottom: Spacing.md, lineHeight: 22 },
  textPost: {
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
    minHeight: 120,
    justifyContent: 'center',
  },
  quoteText: { color: '#fff', fontSize: 18, lineHeight: 28, fontStyle: 'italic' },
  postImage: { width: '100%', height: 200, borderRadius: Radius.lg, marginBottom: Spacing.md },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, marginBottom: Spacing.md },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  reactionsBar: {
    position: 'absolute',
    bottom: 48,
    left: Spacing.lg,
    flexDirection: 'row',
    borderRadius: Radius.full,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    gap: Spacing.md,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  reactionItem: {
    padding: 2,
  },
});
