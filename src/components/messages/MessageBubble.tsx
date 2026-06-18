import { StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/hooks/use-theme';
import { formatTime } from '@/lib/formatting';
import type { Message } from '@/types/chat';
import { Radius, Spacing } from '@/constants/theme';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, isOwn && styles.rowOwn]}>
      <View
        style={[
          styles.bubble,
          isOwn
            ? {
                backgroundColor: colors.primary,
                borderBottomRightRadius: Radius.sm,
              }
            : {
                backgroundColor: colors.muted,
                borderBottomLeftRadius: Radius.sm,
              },
        ]}
      >
        <ThemedText style={{ color: isOwn ? '#fff' : colors.foreground, lineHeight: 20 }}>
          {message.text}
        </ThemedText>
        <ThemedText
          variant="caption"
          style={{
            color: isOwn ? 'rgba(255,255,255,0.7)' : colors.mutedForeground,
            marginTop: 4,
            fontSize: 10,
          }}
        >
          {formatTime(message.created_at)}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 6, paddingHorizontal: Spacing.lg },
  rowOwn: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '78%',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md - 2,
  },
});
