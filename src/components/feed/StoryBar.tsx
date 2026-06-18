import { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Avatar } from '@/components/ui/Avatar';
import { ThemedText } from '@/components/ui/ThemedText';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/providers/auth-provider';
import { storyService } from '@/modules/story.service';
import { STORY_BACKGROUNDS, Radius, Spacing } from '@/constants/theme';
import type { Story } from '@/types/notification';

export function StoryBar() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [textStory, setTextStory] = useState('');
  const [selectedBg, setSelectedBg] = useState<string>(STORY_BACKGROUNDS[0]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const { data: stories = [] } = useQuery<Story[]>({
    queryKey: ['stories'],
    queryFn: storyService.getStories,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      storyService.createTextStory({
        content: textStory,
        background: selectedBg,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] });
      setCreateOpen(false);
      setTextStory('');
      setSelectedImage(null);
    },
    onError: () => {
      Alert.alert('Error', 'Failed to share text story.');
    },
  });

  const mediaMutation = useMutation({
    mutationFn: async () => {
      if (!selectedImage) return;
      const formData = new FormData();
      formData.append('media', {
        uri: selectedImage,
        name: 'story.jpg',
        type: 'image/jpeg',
      } as any);
      formData.append('type', 'IMAGE');
      if (textStory) formData.append('caption', textStory);
      return storyService.createMediaStory(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stories'] });
      setCreateOpen(false);
      setTextStory('');
      setSelectedImage(null);
    },
    onError: () => {
      Alert.alert('Error', 'Failed to share media story.');
    },
  });

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const openStory = (index: number) => {
    setActiveIndex(index);
    setViewerOpen(true);
    if (stories[index]?.id) storyService.viewStory(stories[index].id);
  };

  const activeStory = stories[activeIndex];
  const isImageStory = activeStory && (
    activeStory.type === 'IMAGE' ||
    activeStory.type === 'MEDIA' ||
    (activeStory.content && (
      activeStory.content.startsWith('http://') ||
      activeStory.content.startsWith('https://') ||
      activeStory.content.endsWith('.jpg') ||
      activeStory.content.endsWith('.png') ||
      activeStory.content.endsWith('.jpeg')
    ))
  );

  return (
    <View style={styles.container}>
      <ThemedText variant="label" color="muted" style={styles.label}>
        Souls
      </ThemedText>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={[{ id: 'add', isAdd: true }, ...stories]}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => {
          if ('isAdd' in item && item.isAdd) {
            return (
              <Pressable style={styles.storyItem} onPress={() => setCreateOpen(true)}>
                <View style={[styles.addCircle, { borderColor: colors.primary }]}>
                  <Ionicons name="add" size={24} color={colors.primary} />
                </View>
                <ThemedText variant="caption" color="muted">
                  Add
                </ThemedText>
              </Pressable>
            );
          }
          const story = item as Story;
          const storyIndex = index - 1;
          return (
            <Pressable style={styles.storyItem} onPress={() => openStory(storyIndex)}>
              <View style={[styles.storyRing, { borderColor: colors.primary }]}>
                <Avatar
                  uri={story.users?.avatar_url}
                  name={story.users?.fullname || 'Soul'}
                  size={56}
                />
              </View>
              <ThemedText variant="caption" numberOfLines={1} style={styles.storyName}>
                {story.users?.fullname?.split(' ')[0] || 'Soul'}
              </ThemedText>
            </Pressable>
          );
        }}
      />

      <Modal visible={viewerOpen} animationType="fade" onRequestClose={() => setViewerOpen(false)}>
        <View style={[styles.viewer, { backgroundColor: isImageStory ? '#000' : (activeStory?.background || colors.primary) }]}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.viewerHeader}>
              <View style={styles.viewerUserInfo}>
                {activeStory && (
                  <>
                    <Avatar
                      uri={activeStory.users?.avatar_url}
                      name={activeStory.users?.fullname || 'Soul'}
                      size={36}
                    />
                    <ThemedText style={styles.viewerName}>{activeStory.users?.fullname}</ThemedText>
                  </>
                )}
              </View>
              <Pressable style={styles.closeBtn} onPress={() => setViewerOpen(false)}>
                <Ionicons name="close" size={24} color="#fff" />
              </Pressable>
            </View>

            {activeStory && (
              <View style={styles.viewerBody}>
                {isImageStory ? (
                  <View style={styles.mediaContainer}>
                    <Image
                      source={{ uri: activeStory.content }}
                      style={styles.storyImage}
                      resizeMode="contain"
                    />
                    {activeStory.caption ? (
                      <View style={styles.captionContainer}>
                        <ThemedText style={styles.captionText}>
                          {activeStory.caption}
                        </ThemedText>
                      </View>
                    ) : null}
                  </View>
                ) : (
                  <View style={styles.textContainer}>
                    <ThemedText style={styles.viewerText}>
                      {activeStory.content}
                    </ThemedText>
                  </View>
                )}
              </View>
            )}
          </SafeAreaView>
        </View>
      </Modal>

      <Modal visible={createOpen} animationType="slide" transparent onRequestClose={() => setCreateOpen(false)}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '100%' }}
          >
            <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
              <ThemedText variant="title" style={{ fontSize: 20, marginBottom: Spacing.lg }}>
                Share a Story
              </ThemedText>

              {selectedImage && (
                <View style={styles.previewContainer}>
                  <Image source={{ uri: selectedImage }} style={styles.previewImage} />
                  <Pressable
                    style={[styles.removePreviewBtn, { backgroundColor: colors.card }]}
                    onPress={() => setSelectedImage(null)}
                  >
                    <Ionicons name="close" size={20} color={colors.primary} />
                  </Pressable>
                </View>
              )}

              <TextInput
                placeholder={selectedImage ? "Add a caption..." : "What wisdom moves you today?"}
                placeholderTextColor={colors.placeholder}
                value={textStory}
                onChangeText={setTextStory}
                multiline
                style={[styles.storyInput, { color: colors.foreground, borderColor: colors.border }]}
              />

              <View style={styles.pickerRow}>
                <Pressable onPress={pickImage} style={[styles.imagePickerBtn, { borderColor: colors.border }]}>
                  <Ionicons name="image-outline" size={20} color={colors.primary} />
                  <ThemedText variant="caption" style={{ color: colors.primary }}>
                    {selectedImage ? 'Change Image' : 'Pick Image'}
                  </ThemedText>
                </Pressable>

                {!selectedImage && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bgRow}>
                    {STORY_BACKGROUNDS.map((bg) => (
                      <Pressable
                        key={bg}
                        onPress={() => setSelectedBg(bg)}
                        style={[
                          styles.bgSwatch,
                          { backgroundColor: bg },
                          selectedBg === bg && { borderColor: colors.foreground, borderWidth: 3 },
                        ]}
                      />
                    ))}
                  </ScrollView>
                )}
              </View>

              <View style={styles.modalActions}>
                <Button title="Cancel" variant="outline" onPress={() => setCreateOpen(false)} style={{ flex: 1 }} />
                <Button
                  title="Post"
                  onPress={() => {
                    if (selectedImage) {
                      mediaMutation.mutate();
                    } else {
                      createMutation.mutate();
                    }
                  }}
                  loading={selectedImage ? mediaMutation.isPending : createMutation.isPending}
                  disabled={selectedImage ? false : !textStory.trim()}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.lg },
  label: { marginBottom: Spacing.sm, paddingHorizontal: Spacing.xs },
  list: { gap: Spacing.md },
  storyItem: { alignItems: 'center', width: 72 },
  storyRing: { borderWidth: 2, borderRadius: 36, padding: 2 },
  addCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyName: { marginTop: 4, textAlign: 'center', maxWidth: 72 },
  viewer: { flex: 1 },
  viewerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.2)',
    zIndex: 10,
  },
  viewerUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  viewerName: { color: '#fff', fontWeight: '700', fontSize: 16 },
  closeBtn: {
    padding: Spacing.xs,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerBody: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  mediaContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  storyImage: {
    width: '100%',
    height: '100%',
  },
  captionContainer: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  captionText: {
    color: '#fff',
    fontSize: 16,
    textAlign: 'center',
  },
  textContainer: {
    padding: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewerText: { color: '#fff', fontSize: 22, textAlign: 'center', lineHeight: 32, fontStyle: 'italic' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.xl },
  storyInput: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: Spacing.md,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  imagePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  bgRow: {
    alignItems: 'center',
  },
  bgSwatch: { width: 36, height: 36, borderRadius: 18, marginRight: Spacing.sm },
  previewContainer: {
    position: 'relative',
    width: '100%',
    height: 150,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  removePreviewBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: Radius.full,
    padding: 4,
    opacity: 0.8,
  },
  modalActions: { flexDirection: 'row', gap: Spacing.md },
});
