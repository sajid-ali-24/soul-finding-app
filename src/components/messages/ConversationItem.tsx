import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/ui/Avatar';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/providers/auth-provider';
import { formatTimeAgo } from '@/lib/formatting';
import type { Conversation } from '@/types/chat';
import { Radius, Spacing } from '@/constants/theme';

interface ConversationItemProps {
  conversation: Conversation;
  isActive?: boolean;
  isOnline?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
}

export function ConversationItem({
  conversation,
  isActive,
  isOnline,
  onPress,
  onLongPress,
}: ConversationItemProps) {
  const { colors } = useTheme();
  const { user } = useAuth();

  const isGroup = conversation.type === 'group';
  const otherMember = conversation.conversation_member?.find(
    (m) => m.user_id !== user?.id,
  );
  const displayName = isGroup
    ? conversation.name
    : otherMember?.users?.fullname || 'Fellow Seeker';
  const displayAvatar = isGroup ? undefined : otherMember?.users?.avatar_url;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={[
        styles.item,
        { backgroundColor: isActive ? colors.tabActive : 'transparent' },
      ]}
    >
      <Avatar uri={displayAvatar} name={displayName} size={52} showOnline={isOnline} />
      <View style={styles.content}>
        <View style={styles.row}>
          <ThemedText style={styles.name} numberOfLines={1}>
            {displayName}
          </ThemedText>
          <ThemedText variant="caption" color="muted">
            {conversation.last_message_at ? formatTimeAgo(conversation.last_message_at) : ''}
          </ThemedText>
        </View>
        <ThemedText variant="caption" color="muted" numberOfLines={1}>
          {conversation.last_message || 'Start a conversation...'}
        </ThemedText>
      </View>
      {isGroup && (
        <View style={[styles.groupBadge, { backgroundColor: colors.secondary }]}>
          <ThemedText variant="caption" style={{ color: '#fff', fontSize: 10 }}>
            Circle
          </ThemedText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.xl,
  },
  content: { flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  name: { fontWeight: '700', fontSize: 15, flex: 1, marginRight: Spacing.sm },
  groupBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full },
});
