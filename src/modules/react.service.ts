import { apiClient } from '@/lib/api-client';

const react = (payload: { targetId: string; userId: string; reactions: number; type: string }) =>
  apiClient.post('/react', { ...payload, targetType: 'POST' });

const unreact = (payload: { targetId: string; userId: string; reactions: number }) =>
  apiClient.delete('/react', { data: payload });

export const reactService = { react, unreact };
