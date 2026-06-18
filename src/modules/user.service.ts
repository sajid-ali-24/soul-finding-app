import { apiClient } from '@/lib/api-client';

const fetchUserByUsername = async (username: string) => {
  const { data } = await apiClient.get(`/user/profile/${username}`);
  return data;
};

const searchUsers = (query: string) =>
  apiClient.get(`/user/search?q=${encodeURIComponent(query)}`);

export const userService = {
  fetchUserByUsername,
  searchUsers,
};
