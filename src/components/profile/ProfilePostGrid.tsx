import { Dimensions, Image, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/hooks/use-theme';
import type { Post } from '@/types/post';
import { Radius, Spacing } from '@/constants/theme';

interface ProfilePostGridProps {
  posts: Post[];
  onPress?: (post: Post) => void;
}

const { width } = Dimensions.get('window');
const gap = Spacing.sm;
const columns = 3;
const itemSize = (width - Spacing.lg * 2 - gap * (columns - 1)) / columns;

export function ProfilePostGrid({ posts, onPress }: ProfilePostGridProps) {
  const { colors } = useTheme();

  if (!posts.length) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.muted }]}>
        <Ionicons name="book-outline" size={40} color={colors.mutedForeground} />
        <ThemedText color="muted" style={{ marginTop: Spacing.md, textAlign: 'center' }}>
          No wisdom shared yet. Be the first to reflect.
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={styles.grid}>
      {posts.map((post) => {
        const bg =
          typeof post.meta?.background === 'string' && post.meta.background.startsWith('#')
            ? post.meta.background
            : colors.muted;
        const image = post.meta?.images?.[0];

        return (
          <Pressable
            key={post.id}
            style={[styles.gridItem, { width: itemSize, height: itemSize, backgroundColor: image ? 'transparent' : bg }]}
            onPress={() => onPress?.(post)}
          >
            {image ? (
              <Image source={{ uri: image }} style={styles.gridImage} />
            ) : (
              <ThemedText style={styles.gridText} numberOfLines={3}>
                {post.content}
              </ThemedText>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: gap,
    paddingHorizontal: Spacing.lg,
  },
  gridItem: {
    borderRadius: Radius.md,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xs,
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridText: {
    color: '#fff',
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  empty: {
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    padding: Spacing.xxxl,
    alignItems: 'center',
  },
});
