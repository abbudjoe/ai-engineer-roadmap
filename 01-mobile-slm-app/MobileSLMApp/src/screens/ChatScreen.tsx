import React, {useCallback, useRef} from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Text,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {MessageList} from '../components/MessageList';
import {ChatInput} from '../components/ChatInput';
import {LoadingIndicator} from '../components/LoadingIndicator';
import {useConversation} from '../hooks/useConversation';
import {useLLM} from '../hooks/useLLM';
import {RootStackParamList} from '../types';

interface ChatScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Chat'>;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({navigation}) => {
  const {messages, addMessage, updateMessage, setMessageStreaming} =
    useConversation();
  const {state: llmState, generate, stopGeneration} = useLLM();
  const currentMessageIdRef = useRef<string | null>(null);

  const handleSend = useCallback(
    async (text: string) => {
      if (!llmState.isReady || llmState.isGenerating) {
        return;
      }

      addMessage('user', text);

      const assistantMessage = addMessage('assistant', '');
      currentMessageIdRef.current = assistantMessage.id;

      let fullResponse = '';

      await generate(
        [...messages, {id: '', role: 'user', content: text, timestamp: Date.now()}],
        token => {
          fullResponse += token;
          if (currentMessageIdRef.current) {
            updateMessage(currentMessageIdRef.current, fullResponse);
          }
        },
      ).catch(error => {
        if (currentMessageIdRef.current) {
          updateMessage(
            currentMessageIdRef.current,
            `Error: ${error.message || 'Failed to generate response'}`,
          );
        }
      });

      if (currentMessageIdRef.current) {
        setMessageStreaming(currentMessageIdRef.current, false);
      }
      currentMessageIdRef.current = null;
    },
    [
      llmState.isReady,
      llmState.isGenerating,
      messages,
      addMessage,
      updateMessage,
      setMessageStreaming,
      generate,
    ],
  );

  const handleStop = useCallback(() => {
    stopGeneration();
    if (currentMessageIdRef.current) {
      setMessageStreaming(currentMessageIdRef.current, false);
    }
    currentMessageIdRef.current = null;
  }, [stopGeneration, setMessageStreaming]);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('Settings')}
          style={styles.headerButton}>
          <Text style={styles.headerButtonText}>Settings</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  if (llmState.isLoading || llmState.error) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <LoadingIndicator
          progress={llmState.loadingProgress}
          error={llmState.error}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <View style={styles.content}>
          <MessageList messages={messages} />
          <ChatInput
            onSend={handleSend}
            onStop={handleStop}
            disabled={!llmState.isReady}
            isGenerating={llmState.isGenerating}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardAvoid: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  headerButton: {
    paddingHorizontal: 8,
  },
  headerButtonText: {
    color: '#007AFF',
    fontSize: 17,
  },
});
