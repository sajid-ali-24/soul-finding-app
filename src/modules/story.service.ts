import { apiClient } from '@/lib/api-client';

const getStories = async () => {
  const { data } = await apiClient.get('/story');
  return data;
};

const createTextStory = (payload: { content: string; caption?: string; background: string }) =>
  apiClient.post('/story', { type: 'TEXT', ...payload });

const createMediaStory = (formData: FormData) =>
  apiClient.post('/story', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

const viewStory = (storyId: string) => apiClient.post(`/story/${storyId}/view`);

export const storyService = {
  getStories,
  createTextStory,
  createMediaStory,
  viewStory,
};
