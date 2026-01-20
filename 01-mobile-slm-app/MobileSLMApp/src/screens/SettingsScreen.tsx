import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useLLM} from '../hooks/useLLM';
import {storageService} from '../services/storage';

export const SettingsScreen: React.FC = () => {
  const {modelInfo, state: llmState} = useLLM();
  const [conversationStats, setConversationStats] = useState<{
    messageCount: number;
    lastUpdated: number | null;
  }>({messageCount: 0, lastUpdated: null});

  React.useEffect(() => {
    storageService.getConversationStats().then(setConversationStats);
  }, []);

  const handleClearHistory = useCallback(() => {
    Alert.alert(
      'Clear Conversation',
      'Are you sure you want to clear all conversation history? This cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await storageService.clearConversation();
            setConversationStats({messageCount: 0, lastUpdated: null});
            Alert.alert('Success', 'Conversation history cleared.');
          },
        },
      ],
    );
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Model Information</Text>
          <View style={styles.infoCard}>
            <InfoRow label="Model" value={modelInfo.name} />
            <InfoRow label="Size" value={modelInfo.size} />
            <InfoRow label="Quantization" value={modelInfo.quantization} />
            <InfoRow
              label="Context Length"
              value={`${modelInfo.contextLength} tokens`}
            />
            <InfoRow
              label="Status"
              value={
                llmState.isReady
                  ? 'Ready'
                  : llmState.isLoading
                    ? 'Loading...'
                    : 'Error'
              }
              valueColor={
                llmState.isReady
                  ? '#34C759'
                  : llmState.isLoading
                    ? '#FF9500'
                    : '#FF3B30'
              }
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conversation</Text>
          <View style={styles.infoCard}>
            <InfoRow
              label="Messages"
              value={conversationStats.messageCount.toString()}
            />
            <InfoRow
              label="Last Updated"
              value={
                conversationStats.lastUpdated
                  ? new Date(conversationStats.lastUpdated).toLocaleString()
                  : 'Never'
              }
            />
          </View>
          <TouchableOpacity
            style={styles.dangerButton}
            onPress={handleClearHistory}>
            <Text style={styles.dangerButtonText}>Clear Conversation History</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.infoCard}>
            <InfoRow label="App Version" value="1.0.0" />
            <InfoRow label="Inference Engine" value="llama.cpp" />
            <InfoRow label="React Native" value="0.83.1" />
          </View>
          <Text style={styles.disclaimer}>
            All AI processing is performed locally on your device. No data is
            sent to external servers.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

interface InfoRowProps {
  label: string;
  value: string;
  valueColor?: string;
}

const InfoRow: React.FC<InfoRowProps> = ({label, value, valueColor}) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={[styles.infoValue, valueColor ? {color: valueColor} : null]}>
      {value}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 16,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#C6C6C8',
  },
  infoLabel: {
    fontSize: 16,
    color: '#000000',
  },
  infoValue: {
    fontSize: 16,
    color: '#8E8E93',
  },
  dangerButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    marginTop: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  dangerButtonText: {
    fontSize: 16,
    color: '#FF3B30',
    fontWeight: '500',
  },
  disclaimer: {
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 16,
    lineHeight: 18,
  },
});
