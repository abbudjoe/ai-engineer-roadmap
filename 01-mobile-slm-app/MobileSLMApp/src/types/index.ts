export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

export interface Conversation {
  id: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface LLMState {
  isLoading: boolean;
  isReady: boolean;
  isGenerating: boolean;
  error: string | null;
  loadingProgress: number;
}

export interface ModelInfo {
  name: string;
  size: string;
  quantization: string;
  contextLength: number;
}

export type RootStackParamList = {
  Chat: undefined;
  Settings: undefined;
};
