import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '@/components/layout/AppHeader';
import { ThemedText } from '@/components/ui/ThemedText';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ProfilePostGrid } from '@/components/profile/ProfilePostGrid';
import { PostCard } from '@/components/feed/PostCard';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/providers/auth-provider';
import { userService } from '@/modules/user.service';
import { postService } from '@/modules/post.service';
import { followService } from '@/modules/follow.service';
import { Radius, Spacing } from '@/constants/theme';
import type { Post } from '@/types/post';

export default function UserProfileScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const { colors } = useTheme();
  const { user: currentUser } = useAuth();
  const router = useRouter();

  const { data: profile, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => userService.fetchUserByUsername(username!),
    enabled: !!username,
  });

  const profileUser = profile || null;

  const { data: postsData } = useQuery({
    queryKey: ['author-posts', profileUser?.id],
    queryFn: () => postService.getPostsByAuthor(profileUser!.id),
    enabled: !!profileUser?.id,
  });

  const posts = ((postsData as any)?.data || []) as Post[];

  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [followModalOpen, setFollowModalOpen] = useState(false);
  const [followModalType, setFollowModalType] = useState<'followers' | 'following'>('followers');

  const { data: followUsersData, isLoading: isLoadingFollowUsers, refetch: refetchFollowUsers } = useQuery({
    queryKey: ['follow-list', followModalType, profileUser?.id],
    queryFn: () => {
      if (followModalType === 'followers') {
        return followService.getFollowers(profileUser!.id);
      } else {
        return followService.getFollowings(profileUser!.id);
      }
    },
    enabled: followModalOpen && !!profileUser?.id,
  });

  const followUsers = (followUsersData || []) as any[];

  const { data: isFollowing, refetch: refetchIsFollowing } = useQuery({
    queryKey: ['is-following', profileUser?.id],
    queryFn: async () => {
      try {
        const response = await followService.isFollowing(profileUser!.id);
        return !!response?.data;
      } catch {
        return false;
      }
    },
    enabled: !!profileUser?.id && profileUser.id !== currentUser?.id,
  });

  const followMutation = useMutation({
    mutationFn: () => followService.follow(profileUser!.id),
    onSuccess: () => {
      refetchIsFollowing();
      refetch();
    },
    onError: () => Alert.alert('Error', 'Failed to follow user.'),
  });

  const unfollowMutation = useMutation({
    mutationFn: () => followService.unfollow(profileUser!.id),
    onSuccess: () => {
      refetchIsFollowing();
      refetch();
    },
    onError: () => Alert.alert('Error', 'Failed to unfollow user.'),
  });

  const removeFollowerMutation = useMutation({
    mutationFn: (targetUserId: string) => followService.removeFollower(targetUserId),
    onSuccess: () => {
      refetchFollowUsers();
      refetch();
    },
    onError: () => Alert.alert('Error', 'Failed to remove follower.'),
  });

  const listUnfollowMutation = useMutation({
    mutationFn: (targetUserId: string) => followService.unfollow(targetUserId),
    onSuccess: () => {
      refetchFollowUsers();
      refetch();
    },
    onError: () => Alert.alert('Error', 'Failed to unfollow user.'),
  });

  const openFollowList = (type: 'followers' | 'following') => {
    setFollowModalType(type);
    setFollowModalOpen(true);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} style={{ marginTop: 80 }} />
      </SafeAreaView>
    );
  }

  if (!profileUser) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <ThemedText>User not found.</ThemedText>
          <Button title="Go Back" onPress={() => router.back()} style={{ marginTop: Spacing.md }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={24} color={colors.foreground} />
        </Pressable>
        <ThemedText variant="subtitle" style={{ fontWeight: '700' }}>
          @{profileUser.username}
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        contentContainerStyle={styles.scroll}
      >
        <View style={[styles.hero, { backgroundColor: colors.muted }]}>
          <Avatar uri={profileUser.avatar_url} name={profileUser.fullname || 'User'} size={96} />
          <ThemedText variant="title" style={styles.name}>
            {profileUser.fullname}
          </ThemedText>
          <ThemedText variant="label" color="muted">
            Seeker of the Quiet Way
          </ThemedText>
          {profileUser.bio && (
            <ThemedText color="muted" style={styles.bio}>
              {profileUser.bio}
            </ThemedText>
          )}

          {profileUser.id !== currentUser?.id && (
            <Button
              title={isFollowing ? 'Following' : 'Follow'}
              variant={isFollowing ? 'outline' : 'ghost'}
              onPress={() => isFollowing ? unfollowMutation.mutate() : followMutation.mutate()}
              loading={followMutation.isPending || unfollowMutation.isPending}
              style={{ marginTop: Spacing.md, width: 120, height: 36, borderRadius: Radius.full }}
            />
          )}
        </View>

        <View style={[styles.stats, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[
            { value: profileUser.followers_count ?? 0, label: 'Followers', key: 'followers' },
            { value: profileUser.following_count ?? 0, label: 'Following', key: 'following' },
            { value: profileUser.posts_count ?? posts.length, label: 'Reflections', key: 'reflections' },
          ].map((stat) => (
            <Pressable
              key={stat.label}
              style={styles.stat}
              onPress={() => {
                if (stat.key === 'followers' || stat.key === 'following') {
                  openFollowList(stat.key);
                }
              }}
            >
              <ThemedText style={styles.statValue}>
                {typeof stat.value === 'number' && stat.value >= 1000
                  ? `${(stat.value / 1000).toFixed(1)}k`
                  : stat.value}
              </ThemedText>
              <ThemedText variant="label" color="muted">
                {stat.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionTitle}>
          <ThemedText variant="subtitle" style={{ fontSize: 16, fontWeight: '700' }}>
            Shared Wisdom
          </ThemedText>
        </View>

        <ProfilePostGrid posts={posts} onPress={(post) => setSelectedPost(post)} />
      </ScrollView>

      {/* Followers / Following Modal */}
      <Modal visible={followModalOpen} animationType="slide" transparent onRequestClose={() => setFollowModalOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <ThemedText variant="title" style={{ fontSize: 20 }}>
                {followModalType === 'followers' ? 'Followers' : 'Following'}
              </ThemedText>
              <Pressable onPress={() => setFollowModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.foreground} />
              </Pressable>
            </View>

            {isLoadingFollowUsers ? (
              <ActivityIndicator color={colors.primary} style={{ marginVertical: 20 }} />
            ) : (
              <FlatList
                data={followUsers}
                keyExtractor={(item) => item.id}
                style={{ maxHeight: 400 }}
                renderItem={({ item }) => (
                  <View style={[styles.userRow, { borderBottomColor: colors.border }]}>
                    <Avatar uri={item.avatar_url} name={item.fullname} size={40} />
                    <View style={{ flex: 1, marginLeft: Spacing.md }}>
                      <ThemedText style={{ fontWeight: '700' }}>{item.fullname}</ThemedText>
                      <ThemedText variant="caption" color="muted">@{item.username}</ThemedText>
                    </View>
                    {profileUser.id === currentUser?.id && (
                      <>
                        {followModalType === 'following' && (
                          <Button
                            title="Unfollow"
                            variant="outline"
                            style={{ height: 32, paddingHorizontal: 12 }}
                            onPress={() => {
                              Alert.alert('Unfollow', `Unfollow @${item.username}?`, [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Unfollow', style: 'destructive', onPress: () => listUnfollowMutation.mutate(item.id) }
                              ]);
                            }}
                          />
                        )}
                        {followModalType === 'followers' && (
                          <Button
                            title="Remove"
                            variant="outline"
                            style={{ height: 32, paddingHorizontal: 12 }}
                            onPress={() => {
                              Alert.alert('Remove Follower', `Remove @${item.username} from followers?`, [
                                { text: 'Cancel', style: 'cancel' },
                                { text: 'Remove', style: 'destructive', onPress: () => removeFollowerMutation.mutate(item.id) }
                              ]);
                            }}
                          />
                        )}
                      </>
                    )}
                  </View>
                )}
                ListEmptyComponent={
                  <ThemedText color="muted" style={{ textAlign: 'center', marginVertical: 20, fontStyle: 'italic' }}>
                    No souls found.
                  </ThemedText>
                }
              />
            )}
          </View>
        </View>
      </Modal>

      {/* Post Detail Modal */}
      <Modal visible={!!selectedPost} animationType="slide" transparent onRequestClose={() => setSelectedPost(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.background, maxHeight: '90%' }]}>
            <View style={styles.modalHeader}>
              <ThemedText variant="title" style={{ fontSize: 20 }}>Reflection</ThemedText>
              <Pressable onPress={() => setSelectedPost(null)}>
                <Ionicons name="close" size={24} color={colors.foreground} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
              {selectedPost && <PostCard post={selectedPost} />}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 100 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  name: { marginTop: Spacing.md, fontSize: 24 },
  bio: { marginTop: Spacing.md, textAlign: 'center', fontStyle: 'italic', lineHeight: 22 },
  stats: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginTop: -Spacing.xl,
    borderRadius: Radius.full,
    borderWidth: 1,
    paddingVertical: Spacing.lg,
    justifyContent: 'space-around',
  },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '700' },
  sectionTitle: {
    marginTop: Spacing.xl,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.xl, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  userRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, gap: Spacing.md },
});
