import { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { ThemedText } from '@/components/ui/ThemedText';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/use-theme';
import { postService } from '@/modules/post.service';
import { STORY_BACKGROUNDS, Radius, Spacing } from '@/constants/theme';

export function CreatePostFab() {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [selectedBg, setSelectedBg] = useState<string>(STORY_BACKGROUNDS[0]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera roll permissions to upload images.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const mutation = useMutation({
    mutationFn: () => {
      if (selectedImage) {
        const formData = new FormData();
        formData.append('content', content);
        formData.append('type', 'IMAGE');
        formData.append('image', {
          uri: selectedImage,
          name: 'post.jpg',
          type: 'image/jpeg',
        } as any);
        return postService.createMediaPost(formData);
      } else {
        return postService.createPost({
          content,
          type: 'TEXT_GRADIENT',
          meta: { background: selectedBg },
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      setOpen(false);
      setContent('');
      setSelectedImage(null);
    },
    onError: () => {
      Alert.alert('Error', 'Failed to share reflection.');
    },
  });

  return (
    <>
      <Pressable
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => setOpen(true)}
      >
        <Ionicons name="create-outline" size={24} color="#fff" />
      </Pressable>

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '100%' }}
          >
            <View style={[styles.sheet, { backgroundColor: colors.card }]}>
              <ThemedText variant="title" style={{ fontSize: 20, marginBottom: Spacing.lg }}>
                Share Wisdom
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
                placeholder={selectedImage ? "Add a description..." : "Share a reflection with the community..."}
                placeholderTextColor={colors.placeholder}
                value={content}
                onChangeText={setContent}
                multiline
                style={[styles.input, { color: colors.foreground, borderColor: colors.border }]}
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
                          styles.swatch,
                          { backgroundColor: bg },
                          selectedBg === bg && { borderColor: colors.foreground, borderWidth: 3 },
                        ]}
                      />
                    ))}
                  </ScrollView>
                )}
              </View>

              <View style={styles.actions}>
                <Button title="Cancel" variant="outline" onPress={() => setOpen(false)} style={{ flex: 1 }} />
                <Button
                  title="Post"
                  onPress={() => mutation.mutate()}
                  loading={mutation.isPending}
                  disabled={selectedImage ? false : !content.trim()}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, padding: Spacing.xl },
  input: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    minHeight: 120,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  swatch: { width: 32, height: 32, borderRadius: 16 },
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
  actions: { flexDirection: 'row', gap: Spacing.md },
});
