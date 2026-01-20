import AsyncStorage from '@react-native-async-storage/async-storage';
import {Conversation, Message} from '../types';

const CONVERSATION_KEY = '@mobileslm_conversation';

export const storageService = {
  async saveConversation(messages: Message[]): Promise<void> {
    const conversation: Conversation = {
      id: 'default',
      messages,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await AsyncStorage.setItem(CONVERSATION_KEY, JSON.stringify(conversation));
  },

  async loadConversation(): Promise<Message[]> {
    const data = await AsyncStorage.getItem(CONVERSATION_KEY);
    if (!data) {
      return [];
    }
    const conversation: Conversation = JSON.parse(data);
    return conversation.messages;
  },

  async clearConversation(): Promise<void> {
    await AsyncStorage.removeItem(CONVERSATION_KEY);
  },

  async getConversationStats(): Promise<{
    messageCount: number;
    lastUpdated: number | null;
  }> {
    const data = await AsyncStorage.getItem(CONVERSATION_KEY);
    if (!data) {
      return {messageCount: 0, lastUpdated: null};
    }
    const conversation: Conversation = JSON.parse(data);
    return {
      messageCount: conversation.messages.length,
      lastUpdated: conversation.updatedAt,
    };
  },
};
