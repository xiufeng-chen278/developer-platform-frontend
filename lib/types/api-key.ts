// API 密钥相关类型定义

export interface ApiKey {
  id: number;
  label: string;
  key: string;
  level_snapshot: number;
  created_at: string;
  last_used_at: string | null;
}

export interface ApiKeysResponse {
  keys: ApiKey[];
}

export interface CreateApiKeyRequest {
  label?: string;
}
