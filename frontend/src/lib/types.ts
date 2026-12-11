export interface User {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Attachment {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
  is_fallback: boolean;
  urgent: boolean;
  attachments: Attachment[];
}

export interface ConversationSummary {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
}

export interface Conversation extends ConversationSummary {
  messages: Message[];
}

export interface AuthResponse {
  user: User;
}

export interface ChatResponse {
  conversation: Conversation;
  assistant_message: Message;
  mode: "live" | "demo_fallback" | "refusal";
}

export interface ValidationResponse {
  allowed: boolean;
  urgent: boolean;
  refusal: string | null;
}

export interface UserSettings {
  theme: "light" | "dark" | "system";
  language: string;
  voice_enabled: boolean;
  notifications_enabled: boolean;
}
