import type { User } from './user';

export interface Notification {
  id: string;
  title: string;
  body: string;
  type: string;
  read: boolean;
  created_at: string;
  users: User;
}

export interface Story {
  id: string;
  type: 'TEXT' | 'MEDIA' | 'IMAGE';
  content?: string;
  caption?: string;
  background?: string;
  media_url?: string;
  image_url?: string;
  url?: string;
  created_at: string;
  expires_at?: string;
  users: {
    id?: string;
    username?: string;
    fullname?: string;
    avatar_url?: string;
  };
}
