import {useState, useEffect, useCallback} from 'react';
import {Message} from '../types';
import {storageService} from '../services/storage';

interface UseConversationReturn {
  messages: Message[];
  addMessage: (role: 'user' | 'assistant', content: string) => Message;
  updateMessage: (id: string, content: string) => void;
  setMessageStreaming: (id: string, isStreaming: boolean) => void;
  clearMessages: () => Promise<void>;
  isLoading: boolean;
}

export const useConversation = (): UseConversationReturn => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadMessages = async () => {
      const savedMessages = await storageService.loadConversation();
      setMessages(savedMessages);
      setIsLoading(false);
    };
    loadMessages();
  }, []);

  useEffect(() => {
    if (!isLoading && messages.length > 0) {
      const nonStreamingMessages = messages.filter(m => !m.isStreaming);
      storageService.saveConversation(nonStreamingMessages);
    }
  }, [messages, isLoading]);

  const addMessage = useCallback(
    (role: 'user' | 'assistant', content: string): Message => {
      const newMessage: Message = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        role,
        content,
        timestamp: Date.now(),
        isStreaming: role === 'assistant',
      };
      setMessages(prev => [...prev, newMessage]);
      return newMessage;
    },
    [],
  );

  const updateMessage = useCallback((id: string, content: string) => {
    setMessages(prev =>
      prev.map(msg => (msg.id === id ? {...msg, content} : msg)),
    );
  }, []);

  const setMessageStreaming = useCallback(
    (id: string, isStreaming: boolean) => {
      setMessages(prev =>
        prev.map(msg => (msg.id === id ? {...msg, isStreaming} : msg)),
      );
    },
    [],
  );

  const clearMessages = useCallback(async () => {
    await storageService.clearConversation();
    setMessages([]);
  }, []);

  return {
    messages,
    addMessage,
    updateMessage,
    setMessageStreaming,
    clearMessages,
    isLoading,
  };
};
