import {useState, useEffect, useCallback, useRef} from 'react';
import {LLMState, Message, ModelInfo} from '../types';
import {llmService} from '../services/llm';

interface UseLLMReturn {
  state: LLMState;
  generate: (
    messages: Message[],
    onToken: (token: string) => void,
  ) => Promise<string>;
  stopGeneration: () => void;
  modelInfo: ModelInfo;
}

export const useLLM = (): UseLLMReturn => {
  const [state, setState] = useState<LLMState>({
    isLoading: true,
    isReady: false,
    isGenerating: false,
    error: null,
    loadingProgress: 0,
  });

  const isInitializing = useRef(false);

  useEffect(() => {
    const initializeModel = async () => {
      if (isInitializing.current || llmService.isInitialized()) {
        if (llmService.isInitialized()) {
          setState(prev => ({
            ...prev,
            isLoading: false,
            isReady: true,
            loadingProgress: 1,
          }));
        }
        return;
      }

      isInitializing.current = true;

      setState(prev => ({
        ...prev,
        isLoading: true,
        error: null,
        loadingProgress: 0,
      }));

      await llmService.initialize(progress => {
        setState(prev => ({...prev, loadingProgress: progress}));
      });

      setState(prev => ({
        ...prev,
        isLoading: false,
        isReady: true,
        loadingProgress: 1,
      }));
    };

    initializeModel().catch(error => {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error.message || 'Failed to initialize model',
      }));
      isInitializing.current = false;
    });

    return () => {
      llmService.release();
    };
  }, []);

  const generate = useCallback(
    async (
      messages: Message[],
      onToken: (token: string) => void,
    ): Promise<string> => {
      if (!state.isReady) {
        throw new Error('Model not ready');
      }

      setState(prev => ({...prev, isGenerating: true, error: null}));

      const result = await llmService.generateResponse(messages, onToken);

      setState(prev => ({...prev, isGenerating: false}));

      return result;
    },
    [state.isReady],
  );

  const stopGeneration = useCallback(() => {
    llmService.stopGeneration();
    setState(prev => ({...prev, isGenerating: false}));
  }, []);

  return {
    state,
    generate,
    stopGeneration,
    modelInfo: llmService.getModelInfo(),
  };
};
