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
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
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

type ProfileTab = 'wisdom' | 'journals';

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProfileTab>('wisdom');

  const { data: profile, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['profile', user?.username],
    queryFn: () => userService.fetchUserByUsername(user!.username),
    enabled: !!user?.username,
  });

  const { data: postsData } = useQuery({
    queryKey: ['author-posts', user?.id],
    queryFn: () => postService.getPostsByAuthor(user!.id),
    enabled: !!user?.id,
  });

  const posts = ((postsData as any)?.data || []) as Post[];
  const profileUser = profile || user;

  const queryClient = useQueryClient();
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

  const removeFollowerMutation = useMutation({
    mutationFn: (targetUserId: string) => followService.removeFollower(targetUserId),
    onSuccess: () => {
      refetchFollowUsers();
      refetch();
    },
    onError: () => Alert.alert('Error', 'Failed to remove follower.'),
  });

  const unfollowMutation = useMutation({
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

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} style={{ marginTop: 80 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader />
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        contentContainerStyle={styles.scroll}
      >
        <View style={[styles.hero, { backgroundColor: colors.muted }]}>
          <Avatar uri={profileUser?.avatar_url} name={profileUser?.fullname || 'User'} size={96} />
          <ThemedText variant="title" style={styles.name}>
            {profileUser?.fullname}
          </ThemedText>
          <ThemedText variant="label" color="muted">
            Seeker of the Quiet Way
          </ThemedText>
          {profileUser?.bio && (
            <ThemedText color="muted" style={styles.bio}>
              {profileUser.bio}
            </ThemedText>
          )}
        </View>

        <View style={[styles.stats, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[
            { value: profileUser?.followers_count ?? 0, label: 'Followers', key: 'followers' },
            { value: profileUser?.following_count ?? 0, label: 'Following', key: 'following' },
            { value: profileUser?.posts_count ?? posts.length, label: 'Reflections', key: 'reflections' },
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

        <View style={styles.tabRow}>
          {(['wisdom', 'journals'] as ProfileTab[]).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                activeTab === tab && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
              ]}
            >
              <ThemedText
                style={{
                  fontWeight: activeTab === tab ? '700' : '400',
                  color: activeTab === tab ? colors.primary : colors.mutedForeground,
                }}
              >
                {tab === 'wisdom' ? 'Shared Wisdom' : 'Daily Journals'}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        {activeTab === 'wisdom' ? (
          <ProfilePostGrid posts={posts} onPress={(post) => setSelectedPost(post)} />
        ) : (
          <View style={[styles.emptyJournals, { backgroundColor: colors.muted }]}>
            <Ionicons name="journal-outline" size={40} color={colors.mutedForeground} />
            <ThemedText color="muted" style={{ marginTop: Spacing.md, textAlign: 'center' }}>
              Your daily journals will appear here.
            </ThemedText>
          </View>
        )}

        <View style={styles.actions}>
          <Button title="Settings" variant="outline" onPress={() => router.push('/settings')} />
          <Button title="Sign Out" variant="ghost" onPress={handleLogout} />
        </View>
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
                    {followModalType === 'following' && (
                      <Button
                        title="Unfollow"
                        variant="outline"
                        style={{ height: 32, paddingHorizontal: 12 }}
                        onPress={() => {
                          Alert.alert('Unfollow', `Unfollow @${item.username}?`, [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Unfollow', style: 'destructive', onPress: () => unfollowMutation.mutate(item.id) }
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
  tabRow: {
    flexDirection: 'row',
    marginTop: Spacing.xl,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.xl,
  },
  tab: { paddingBottom: Spacing.sm },
  emptyJournals: {
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    padding: Spacing.xxxl,
    alignItems: 'center',
  },
  actions: { padding: Spacing.lg, gap: Spacing.md, marginTop: Spacing.lg },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.xl, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  userRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, gap: Spacing.md },
});
