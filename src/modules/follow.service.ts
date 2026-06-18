import { apiClient } from '@/lib/api-client';

const follow = (userId: string) => apiClient.post(`/activity/follow/${userId}`);
const unfollow = (userId: string) => apiClient.delete(`/activity/unfollow/${userId}`);
const isFollowing = (userId: string) => apiClient.post(`/activity/is-following/${userId}`);
const getSuggestions = async () => {
  const { data } = await apiClient.get('/activity/suggestions');
  return data;
};
const getFollowers = async (userId: string) => {
  const { data } = await apiClient.get(`/activity/followers/${userId}`);
  return data;
};
const getFollowings = async (userId: string) => {
  const { data } = await apiClient.get(`/activity/following/${userId}`);
  return data;
};
const removeFollower = (userId: string) => apiClient.delete(`/activity/followers/${userId}`);

export const followService = {
  follow,
  unfollow,
  isFollowing,
  getSuggestions,
  getFollowers,
  getFollowings,
  removeFollower,
};
