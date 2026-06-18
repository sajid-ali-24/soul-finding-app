import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { getAuthToken } from '@/lib/auth-token';
import { useAuth } from './auth-provider';
import {
  SOCKET_EVENTS,
  type MessageReadPayload,
  type ReceiveMessagePayload,
  type SendMessagePayload,
  type TypingPayload,
  type UserPresencePayload,
} from '@/lib/socket-events';

const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL || 'http://localhost:3000';

interface SocketContextType {
  isConnected: boolean;
  onlineUsers: Set<string>;
  sendMessage: (payload: SendMessagePayload) => void;
  sendTypingStart: (payload: TypingPayload) => void;
  sendTypingStop: (payload: TypingPayload) => void;
  markAsRead: (payload: MessageReadPayload) => void;
  onReceiveMessage: (cb: (payload: ReceiveMessagePayload) => void) => () => void;
  onTypingStart: (cb: (payload: TypingPayload) => void) => () => void;
  onTypingStop: (cb: (payload: TypingPayload) => void) => () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    let socket: Socket;
    (async () => {
      const token = await getAuthToken();
      socket = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket', 'polling'],
        autoConnect: true,
      });
      socketRef.current = socket;

      socket.on('connect', () => {
        setIsConnected(true);
        socket.emit(SOCKET_EVENTS.JOIN, user.id);
      });

      socket.on('disconnect', () => setIsConnected(false));

      socket.on(SOCKET_EVENTS.GET_ONLINE_USERS, (userIds: string[]) => {
        setOnlineUsers(new Set(userIds));
      });

      socket.on(SOCKET_EVENTS.USER_ONLINE, ({ userId }: UserPresencePayload) => {
        setOnlineUsers((prev) => new Set([...prev, userId]));
      });

      socket.on(SOCKET_EVENTS.USER_OFFLINE, ({ userId }: UserPresencePayload) => {
        setOnlineUsers((prev) => {
          const next = new Set(prev);
          next.delete(userId);
          return next;
        });
      });
    })();

    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setIsConnected(false);
      setOnlineUsers(new Set());
    };
  }, [isAuthenticated, user?.id]);

  const sendMessage = (payload: SendMessagePayload) => {
    socketRef.current?.emit(SOCKET_EVENTS.SEND_MESSAGE, payload);
  };

  const sendTypingStart = (payload: TypingPayload) => {
    socketRef.current?.emit(SOCKET_EVENTS.TYPING_START, payload);
  };

  const sendTypingStop = (payload: TypingPayload) => {
    socketRef.current?.emit(SOCKET_EVENTS.TYPING_STOP, payload);
  };

  const markAsRead = (payload: MessageReadPayload) => {
    socketRef.current?.emit(SOCKET_EVENTS.MESSAGE_READ, payload);
  };

  const onReceiveMessage = (cb: (p: ReceiveMessagePayload) => void) => {
    socketRef.current?.on(SOCKET_EVENTS.RECEIVE_MESSAGE, cb);
    return () => {
      socketRef.current?.off(SOCKET_EVENTS.RECEIVE_MESSAGE, cb);
    };
  };

  const onTypingStart = (cb: (p: TypingPayload) => void) => {
    socketRef.current?.on(SOCKET_EVENTS.TYPING_START, cb);
    return () => {
      socketRef.current?.off(SOCKET_EVENTS.TYPING_START, cb);
    };
  };

  const onTypingStop = (cb: (p: TypingPayload) => void) => {
    socketRef.current?.on(SOCKET_EVENTS.TYPING_STOP, cb);
    return () => {
      socketRef.current?.off(SOCKET_EVENTS.TYPING_STOP, cb);
    };
  };

  return (
    <SocketContext.Provider
      value={{
        isConnected,
        onlineUsers,
        sendMessage,
        sendTypingStart,
        sendTypingStop,
        markAsRead,
        onReceiveMessage,
        onTypingStart,
        onTypingStop,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
}
