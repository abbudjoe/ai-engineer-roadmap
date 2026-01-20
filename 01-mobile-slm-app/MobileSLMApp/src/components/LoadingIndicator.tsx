import React, {memo} from 'react';
import {View, Text, StyleSheet, ActivityIndicator} from 'react-native';

interface LoadingIndicatorProps {
  progress: number;
  error: string | null;
}

export const LoadingIndicator = memo(
  ({progress, error}: LoadingIndicatorProps) => {
    if (error) {
      return (
        <View style={styles.container}>
          <Text style={styles.errorText}>Failed to load model</Text>
          <Text style={styles.errorDetail}>{error}</Text>
        </View>
      );
    }

    const percentage = Math.round(progress * 100);
    const statusText =
      progress < 0.9 ? 'Downloading model...' : 'Initializing model...';

    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.statusText}>{statusText}</Text>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, {width: `${percentage}%`}]} />
        </View>
        <Text style={styles.progressText}>{percentage}%</Text>
        {progress < 0.9 && (
          <Text style={styles.sizeText}>Model size: ~700MB</Text>
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#FFFFFF',
  },
  statusText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#000000',
    marginTop: 16,
    marginBottom: 24,
  },
  progressBarContainer: {
    width: '80%',
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 15,
    color: '#8E8E93',
    marginTop: 8,
  },
  sizeText: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 16,
  },
  errorText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FF3B30',
    marginBottom: 8,
  },
  errorDetail: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
});
