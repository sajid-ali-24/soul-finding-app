import { apiClient } from '@/lib/api-client';
import type { Conversation } from '@/types/chat';

const getConversations = async () => {
  const { data } = await apiClient.get('/conversation');
  return data as Conversation[];
};

const getGroupConversations = () => apiClient.get('/conversation/groups');

const startConversation = (participantId: string) =>
  apiClient.post('/conversation/start', { participantId });

const createGroupConversation = ({ name, memberIds }: { name: string; memberIds: string[] }) =>
  apiClient.post('/conversation/groups', { name, memberIds });

const joinGroupByInvite = (inviteCode: string) =>
  apiClient.post(`/conversation/join/${inviteCode}`);

const getMessages = (conversationId: string, skip = 0) =>
  apiClient.get(`/message/${conversationId}?skip=${skip}`);

const sendMessage = (conversationId: string, text: string) =>
  apiClient.post('/message/send', { conversationId, text });

const deleteConversation = (conversationId: string) =>
  apiClient.post(`/conversation/${conversationId}/leave`);

export const chatService = {
  getConversations,
  getGroupConversations,
  startConversation,
  createGroupConversation,
  joinGroupByInvite,
  getMessages,
  sendMessage,
  deleteConversation,
};
