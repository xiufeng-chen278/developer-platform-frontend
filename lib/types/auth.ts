// 认证相关类型定义

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface AuthResponse {
  token: Token;
  user: User;
  synced_at: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (authData: AuthResponse) => void;
  logout: () => void;
  isAuthenticated: boolean;
}
