export interface User {
  id: string;
  fullname: string;
  username: string;
  email: string;
  role: string;
  bio?: string;
  gender?: string;
  phone_number?: string;
  avatar_url?: string;
  is_active?: boolean;
  is_verified?: boolean;
  created_at?: string;
  updated_at?: string;
  followers_count?: number;
  following_count?: number;
  posts_count?: number;
  level?: number;
  last_active_at?: string;
}
