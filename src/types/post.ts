import type { User } from './user';

export interface PostMeta {
  background?: string;
  images?: string[];
  [key: string]: unknown;
}

export interface Post {
  id: string;
  content: string;
  type: string;
  meta: PostMeta;
  created_at: string;
  reactions?: number;
  hasReacted?: boolean;
  myReaction?: string | null;
  userReaction?: string | null;
  viewerReaction?: string | null;
  comments?: number;
  users: {
    id: string;
    fullname: string;
    avatar_url: string;
    username: string;
  };
}

export interface Comment {
  id: string;
  content: string;
  created_at: string;
  users: {
    id: string;
    fullname: string;
    avatar_url?: string;
    username: string;
  };
}
