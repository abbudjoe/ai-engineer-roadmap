import React, {useState, memo} from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
} from 'react-native';
import {Text} from 'react-native';

interface ChatInputProps {
  onSend: (message: string) => void;
  onStop: () => void;
  disabled: boolean;
  isGenerating: boolean;
}

export const ChatInput = memo(
  ({onSend, onStop, disabled, isGenerating}: ChatInputProps) => {
    const [text, setText] = useState('');

    const handleSend = () => {
      const trimmed = text.trim();
      if (trimmed && !disabled) {
        onSend(trimmed);
        setText('');
        Keyboard.dismiss();
      }
    };

    const handlePress = () => {
      if (isGenerating) {
        onStop();
      } else {
        handleSend();
      }
    };

    const canSend = text.trim().length > 0 && !disabled;

    return (
      <View style={styles.container}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder={disabled ? 'Loading model...' : 'Type a message...'}
            placeholderTextColor="#8E8E93"
            multiline
            maxLength={2000}
            editable={!disabled && !isGenerating}
            returnKeyType="send"
            onSubmitEditing={handleSend}
            blurOnSubmit={false}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              isGenerating
                ? styles.stopButton
                : canSend
                  ? styles.sendButtonActive
                  : styles.sendButtonDisabled,
            ]}
            onPress={handlePress}
            disabled={!canSend && !isGenerating}>
            <Text
              style={[
                styles.sendButtonText,
                isGenerating || canSend
                  ? styles.sendButtonTextActive
                  : styles.sendButtonTextDisabled,
              ]}>
              {isGenerating ? 'Stop' : 'Send'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F2F2F7',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#C6C6C8',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 44,
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingTop: 0,
    paddingBottom: 0,
    color: '#000000',
  },
  sendButton: {
    marginLeft: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonActive: {
    backgroundColor: '#007AFF',
  },
  sendButtonDisabled: {
    backgroundColor: '#E5E5EA',
  },
  stopButton: {
    backgroundColor: '#FF3B30',
  },
  sendButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  sendButtonTextActive: {
    color: '#FFFFFF',
  },
  sendButtonTextDisabled: {
    color: '#8E8E93',
  },
});
