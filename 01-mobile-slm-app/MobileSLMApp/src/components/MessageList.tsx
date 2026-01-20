import React, {useRef, useEffect, memo} from 'react';
import {FlatList, View, Text, StyleSheet} from 'react-native';
import {Message} from '../types';
import {ChatBubble} from './ChatBubble';

interface MessageListProps {
  messages: Message[];
}

export const MessageList = memo(({messages}: MessageListProps) => {
  const flatListRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({animated: true});
      }, 100);
    }
  }, [messages]);

  const renderItem = ({item}: {item: Message}) => <ChatBubble message={item} />;

  const keyExtractor = (item: Message) => item.id;

  if (messages.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Welcome!</Text>
        <Text style={styles.emptyText}>
          Start a conversation with your on-device AI assistant.
        </Text>
        <Text style={styles.emptySubtext}>
          All processing happens locally on your device.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={flatListRef}
      data={messages}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      keyboardDismissMode="interactive"
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={() =>
        flatListRef.current?.scrollToEnd({animated: true})
      }
    />
  );
});

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#3C3C43',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
});
