import { apiClient } from '@/lib/api-client';

const createComment = (data: { targetId: string; content: string }) =>
  apiClient.post('/comment', data);

const getComments = (targetId: string) => apiClient.get(`/comment/${targetId}`);

export const commentService = { createComment, getComments };
