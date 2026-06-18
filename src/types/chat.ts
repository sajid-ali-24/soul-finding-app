import type { User } from './user';

export type ConversationType = 'private' | 'group';

export interface ConversationMember {
  id: string;
  conversation_id: string;
  user_id: string;
  joined_at: string;
  role: string;
  users: User;
}

export interface Conversation {
  id: string;
  name: string;
  type: ConversationType;
  last_message: string;
  last_message_at: string;
  conversation_member: ConversationMember[];
}

export interface Message {
  id: string;
  text: string;
  conversation_id: string;
  sender_id: string;
  created_at: string;
  users?: User;
}
