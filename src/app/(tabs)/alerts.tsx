import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader } from '@/components/layout/AppHeader';
import { ThemedText } from '@/components/ui/ThemedText';
import { Avatar } from '@/components/ui/Avatar';
import { useTheme } from '@/hooks/use-theme';
import { notificationService } from '@/modules/notification.service';
import { formatTimeAgo } from '@/lib/formatting';
import type { Notification } from '@/types/notification';
import { Radius, Spacing } from '@/constants/theme';

type FilterType = 'all' | 'reflections' | 'followers';

export default function AlertsScreen() {
  const { colors } = useTheme();
  const [filter, setFilter] = useState<FilterType>('all');

  const { data, isLoading, refetch, isRefetching, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ['notifications'],
      queryFn: ({ pageParam = 0 }) => notificationService.getNotifications({ skip: pageParam }),
      getNextPageParam: (lastPage: any) => (lastPage?.hasMore ? lastPage.nextSkip : undefined),
      initialPageParam: 0,
    });

  const notifications = useMemo(() => {
    const all = (data?.pages || []).flatMap((page: any) => {
      if (Array.isArray(page)) return page;
      if (page?.data && Array.isArray(page.data)) return page.data;
      return [];
    }) as Notification[];

    if (filter === 'reflections') {
      return all.filter((n) => n.type?.toLowerCase().includes('comment') || n.body?.toLowerCase().includes('reflect'));
    }
    if (filter === 'followers') {
      return all.filter((n) => n.type?.toLowerCase().includes('follow') || n.body?.toLowerCase().includes('follow'));
    }
    return all;
  }, [data, filter]);

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'reflections', label: 'Reflections' },
    { key: 'followers', label: 'Followers' },
  ];

  const getIcon = (notif: Notification) => {
    if (notif.type?.toLowerCase().includes('follow')) return 'person-add-outline';
    if (notif.type?.toLowerCase().includes('comment')) return 'book-outline';
    return 'notifications-outline';
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <AppHeader />
      <View style={styles.header}>
        <ThemedText variant="title">Alerts</ThemedText>
        <ThemedText color="muted">
          Quiet echoes of your spiritual journey in the community.
        </ThemedText>
      </View>

      <View style={styles.filterRow}>
        {filters.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[
              styles.chip,
              { backgroundColor: filter === f.key ? colors.primary : colors.muted },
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
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={colors.primary} />
        }
        onEndReached={() => hasNextPage && !isFetchingNextPage && fetchNextPage()}
        onEndReachedThreshold={0.3}
        ListHeaderComponent={
          <View style={[styles.quoteCard, { backgroundColor: colors.primary }]}>
            <ThemedText style={styles.quoteCardText}>
              "The heart is a sanctuary of silence."
            </ThemedText>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
              !item.read && { backgroundColor: colors.muted },
            ]}
          >
            <View style={styles.cardRow}>
              <View>
                <Avatar
                  uri={item.users?.avatar_url}
                  name={item.users?.fullname || 'User'}
                  size={44}
                />
                <View style={[styles.typeIcon, { backgroundColor: colors.background }]}>
                  <Ionicons name={getIcon(item) as any} size={12} color={colors.primary} />
                </View>
              </View>
              <View style={styles.cardContent}>
                <ThemedText style={styles.cardTitle}>
                  <ThemedText style={{ fontWeight: '700' }}>{item.title}</ThemedText>{' '}
                  {item.body}
                </ThemedText>
                <ThemedText variant="caption" color="muted" style={styles.timestamp}>
                  {formatTimeAgo(item.created_at).toUpperCase()}
                </ThemedText>
              </View>
              {!item.read && <View style={[styles.unread, { backgroundColor: colors.primary }]} />}
            </View>
          </View>
        )}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
          ) : (
            <ThemedText color="muted" style={styles.empty}>
              No alerts yet. Your journey is quiet for now.
            </ThemedText>
          )
        }
        ListFooterComponent={
          isFetchingNextPage ? <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} /> : null
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  filterRow: { flexDirection: 'row', gap: Spacing.sm, paddingHorizontal: Spacing.lg, marginBottom: Spacing.md },
  chip: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.full },
  list: { padding: Spacing.lg, paddingBottom: 100, gap: Spacing.md },
  quoteCard: {
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  quoteCardText: { color: '#fff', fontSize: 18, fontStyle: 'italic', textAlign: 'center' },
  card: { borderRadius: Radius.xl, borderWidth: 1, padding: Spacing.lg },
  cardRow: { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  typeIcon: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 14, lineHeight: 20 },
  timestamp: { marginTop: 4, letterSpacing: 0.5 },
  unread: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  empty: { textAlign: 'center', marginTop: 40, fontStyle: 'italic' },
});
