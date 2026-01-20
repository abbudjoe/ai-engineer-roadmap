import {initLlama, LlamaContext} from 'llama.rn';
import {Message, ModelInfo} from '../types';
import RNFS from 'react-native-fs';

const MODEL_FILENAME = 'Llama-3.2-1B-Instruct-Q4_K_M.gguf';
const HUGGINGFACE_MODEL_URL =
  'https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/main/Llama-3.2-1B-Instruct-Q4_K_M.gguf';

export interface LLMService {
  initialize: (onProgress?: (progress: number) => void) => Promise<void>;
  generateResponse: (
    messages: Message[],
    onToken: (token: string) => void,
  ) => Promise<string>;
  stopGeneration: () => void;
  release: () => Promise<void>;
  isInitialized: () => boolean;
  getModelInfo: () => ModelInfo;
}

let context: LlamaContext | null = null;
let isGenerating = false;
let shouldStop = false;

const formatPrompt = (messages: Message[]): string => {
  let prompt = '<|begin_of_text|>';

  prompt +=
    '<|start_header_id|>system<|end_header_id|>\n\nYou are a helpful AI assistant running locally on a mobile device. Be concise and helpful.<|eot_id|>';

  for (const msg of messages) {
    const role = msg.role === 'user' ? 'user' : 'assistant';
    prompt += `<|start_header_id|>${role}<|end_header_id|>\n\n${msg.content}<|eot_id|>`;
  }

  prompt += '<|start_header_id|>assistant<|end_header_id|>\n\n';
  return prompt;
};

const getModelPath = (): string => {
  return `${RNFS.DocumentDirectoryPath}/${MODEL_FILENAME}`;
};

const downloadModel = async (
  onProgress?: (progress: number) => void,
): Promise<void> => {
  const modelPath = getModelPath();
  const exists = await RNFS.exists(modelPath);

  if (exists) {
    onProgress?.(1);
    return;
  }

  const downloadResult = RNFS.downloadFile({
    fromUrl: HUGGINGFACE_MODEL_URL,
    toFile: modelPath,
    progress: res => {
      const progress = res.bytesWritten / res.contentLength;
      onProgress?.(progress * 0.9);
    },
    progressInterval: 500,
  });

  const result = await downloadResult.promise;
  if (result.statusCode !== 200) {
    throw new Error(`Failed to download model: HTTP ${result.statusCode}`);
  }
  onProgress?.(0.9);
};

export const llmService: LLMService = {
  async initialize(onProgress?: (progress: number) => void): Promise<void> {
    if (context) {
      return;
    }

    await downloadModel(onProgress);

    const modelPath = getModelPath();
    context = await initLlama({
      model: modelPath,
      n_ctx: 2048,
      n_batch: 512,
      n_threads: 4,
      use_mlock: true,
      use_mmap: true,
    });

    onProgress?.(1);
  },

  async generateResponse(
    messages: Message[],
    onToken: (token: string) => void,
  ): Promise<string> {
    if (!context) {
      throw new Error('Model not initialized');
    }

    if (isGenerating) {
      throw new Error('Generation already in progress');
    }

    isGenerating = true;
    shouldStop = false;
    let fullResponse = '';

    const prompt = formatPrompt(messages);

    const result = await context.completion(
      {
        prompt,
        n_predict: 512,
        temperature: 0.7,
        top_p: 0.9,
        top_k: 40,
        penalty_repeat: 1.1,
        stop: ['<|eot_id|>', '<|end_of_text|>'],
      },
      (data: {token: string}) => {
        if (shouldStop) {
          return false;
        }
        fullResponse += data.token;
        onToken(data.token);
        return true;
      },
    );

    isGenerating = false;
    return result.text || fullResponse;
  },

  stopGeneration(): void {
    shouldStop = true;
  },

  async release(): Promise<void> {
    if (context) {
      await context.release();
      context = null;
    }
    isGenerating = false;
    shouldStop = false;
  },

  isInitialized(): boolean {
    return context !== null;
  },

  getModelInfo(): ModelInfo {
    return {
      name: 'Llama 3.2 1B Instruct',
      size: '~700MB',
      quantization: 'Q4_K_M',
      contextLength: 2048,
    };
  },
};
