import { apiClient } from '@/lib/api-client';

export const getPosts = () => apiClient.get('/post');

export const getPostsByAuthor = (authorId: string) =>
  apiClient.get(`/post/author/${authorId}`);

export const createPost = (data: { content: string; type: string; meta: Record<string, unknown> }) =>
  apiClient.post('/post', data);

export const createMediaPost = (formData: FormData) =>
  apiClient.post('/post', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const postService = {
  getPosts,
  getPostsByAuthor,
  createPost,
  createMediaPost,
};
