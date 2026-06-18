export const SOCKET_EVENTS = {
  JOIN: 'join',
  DISCONNECT: 'disconnect',
  SEND_MESSAGE: 'chat:send_message',
  RECEIVE_MESSAGE: 'chat:receive_message',
  MESSAGE_DELIVERED: 'chat:message_delivered',
  MESSAGE_READ: 'chat:message_read',
  TYPING_START: 'chat:typing_start',
  TYPING_STOP: 'chat:typing_stop',
  USER_ONLINE: 'presence:user_online',
  USER_OFFLINE: 'presence:user_offline',
  GET_ONLINE_USERS: 'presence:get_online_users',
} as const;

export interface SendMessagePayload {
  senderId: string;
  senderName?: string;
  senderAvatar?: string;
  recipientId: string;
  message: string;
  conversationId: string;
  tempId?: string;
  created_at?: string;
}

export type ReceiveMessagePayload = SendMessagePayload;

export interface MessageReadPayload {
  conversationId: string;
  readerId: string;
  senderId: string;
}

export interface TypingPayload {
  senderId: string;
  recipientId: string;
  conversationId: string;
}

export interface UserPresencePayload {
  userId: string;
  lastActiveAt?: string;
}
