import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/layout/AppHeader';
import { ThemedText } from '@/components/ui/ThemedText';
import { StoryBar } from '@/components/feed/StoryBar';
import { PostCard } from '@/components/feed/PostCard';
import { CreatePostFab } from '@/components/feed/CreatePostFab';
import { useTheme } from '@/hooks/use-theme';
import { postService } from '@/modules/post.service';
import type { Post } from '@/types/post';
import { Spacing } from '@/constants/theme';

export default function WisdomScreen() {
  const { colors } = useTheme();

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['posts'],
    queryFn: postService.getPosts,
  });

  const posts = ((data as any)?.data || []) as Post[];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader />
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        ListHeaderComponent={
          <View>
            <ThemedText variant="title" style={styles.title}>
              Wisdom Feed
            </ThemedText>
            <ThemedText color="muted" style={styles.subtitle}>
              Reflections from souls on the path.
            </ThemedText>
            <StoryBar />
          </View>
        }
        renderItem={({ item }) => <PostCard post={item} />}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
          ) : (
            <ThemedText color="muted" style={styles.empty}>
              No reflections yet. Be the first to share one.
            </ThemedText>
          )
        }
      />
      <CreatePostFab />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: Spacing.lg, paddingBottom: 100 },
  title: { marginBottom: 4 },
  subtitle: { marginBottom: Spacing.lg },
  empty: { textAlign: 'center', marginTop: 40, fontStyle: 'italic' },
});
