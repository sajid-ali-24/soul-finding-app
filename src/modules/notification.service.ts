import { apiClient } from '@/lib/api-client';

const getNotifications = async ({ skip = 0, take = 20 }: { skip?: number; take?: number }) => {
  const response = await apiClient.get(`/notification?skip=${skip}&take=${take}`);
  return response;
};

export const notificationService = { getNotifications };
