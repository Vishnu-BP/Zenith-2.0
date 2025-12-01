/**
 * ZENITH - AI Service
 * OpenRouter integration with multi-model fallback
 * Uses free-tier models with automatic failover and timeout handling
 */

/**
 * Clean AI response from unwanted formatting artifacts
 * Removes markdown, HTML tags, and other formatting that shouldn't appear in UI
 */
export function cleanAIResponse(text: string): string {
  if (!text) return '';

  let cleaned = text;

  // Remove thinking/reasoning blocks (some models like DeepSeek add these)
  cleaned = cleaned.replace(/<think>[\s\S]*?<\/think>/gi, '');
  cleaned = cleaned.replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, '');

  // Remove HTML tags
  cleaned = cleaned.replace(/<[^>]*>/g, '');

  // Remove markdown bold/italic (*** ** * __)
  cleaned = cleaned.replace(/\*\*\*([^*]+)\*\*\*/g, '$1');
  cleaned = cleaned.replace(/\*\*([^*]+)\*\*/g, '$1');
  cleaned = cleaned.replace(/\*([^*]+)\*/g, '$1');
  cleaned = cleaned.replace(/__([^_]+)__/g, '$1');
  cleaned = cleaned.replace(/_([^_]+)_/g, '$1');

  // Remove markdown headers (# ## ### etc)
  cleaned = cleaned.replace(/^#{1,6}\s+/gm, '');

  // Remove markdown code blocks
  cleaned = cleaned.replace(/```[\s\S]*?```/g, '');
  cleaned = cleaned.replace(/`([^`]+)`/g, '$1');

  // Remove markdown links [text](url) -> text
  cleaned = cleaned.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  // Remove markdown images ![alt](url)
  cleaned = cleaned.replace(/!\[([^\]]*)\]\([^)]+\)/g, '');

  // Remove markdown blockquotes
  cleaned = cleaned.replace(/^>\s+/gm, '');

  // Remove markdown horizontal rules
  cleaned = cleaned.replace(/^[-*_]{3,}$/gm, '');

  // Remove markdown list markers but keep content
  cleaned = cleaned.replace(/^[\s]*[-*+]\s+/gm, '• ');
  cleaned = cleaned.replace(/^[\s]*\d+\.\s+/gm, '');

  // Remove escape characters
  cleaned = cleaned.replace(/\\([*_`#\[\](){}+\-.!])/g, '$1');

  // Clean up excessive whitespace
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  cleaned = cleaned.replace(/[ \t]+/g, ' ');

  // Trim
  cleaned = cleaned.trim();

  return cleaned;
}

// Free-tier models on OpenRouter - ordered by reliability and speed
const FREE_MODELS = [
  // Gemini models (Google) - fastest and most capable free models
  'google/gemini-2.0-flash-exp:free',
  'google/gemini-exp-1206:free',
  // Fast & reliable models
  'nousresearch/nous-capybara-7b:free',
  'mistralai/mistral-7b-instruct:free',
  'huggingfaceh4/zephyr-7b-beta:free',
  'openchat/openchat-7b:free',
  // Backup models
  'meta-llama/llama-3.2-3b-instruct:free',
  'google/gemma-2-9b-it:free',
  'google/gemma-7b-it:free',
  'gryphe/mythomist-7b:free',
  'undi95/toppy-m-7b:free',
];

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const REQUEST_TIMEOUT = 15000; // 15 seconds timeout per model

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface OpenRouterResponse {
  choices: {
    message: {
      content: string;
    };
  }[];
  error?: {
    message: string;
    code?: number;
  };
}

const SYSTEM_PROMPT = `You are ZENITH AI, a helpful personal life assistant. You help users with:
- Tracking spending and managing budgets
- Setting and achieving goals
- Understanding mood patterns and mental wellness
- Managing documents and files
- Health insights and tips
- Building and maintaining relationships
- Learning and personal development

Be concise, friendly, and actionable in your responses. Keep responses under 200 words unless more detail is specifically requested.`;

/**
 * Fetch with timeout
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

/**
 * Try a single model
 */
async function tryModel(
  model: string,
  messages: ChatMessage[],
  apiKey: string
): Promise<string | null> {
  try {
    const response = await fetchWithTimeout(
      OPENROUTER_API_URL,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://zenith-app.local',
          'X-Title': 'ZENITH Personal Life OS',
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 500,
          temperature: 0.7,
        }),
      },
      REQUEST_TIMEOUT
    );

    const data: OpenRouterResponse = await response.json();

    // Check for API errors
    if (data.error) {
      console.log(`Model ${model} error:`, data.error.message);
      return null;
    }

    // Check for valid response
    if (data.choices && data.choices[0]?.message?.content) {
      return cleanAIResponse(data.choices[0].message.content);
    }

    console.log(`Model ${model} returned empty response`);
    return null;
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.log(`Model ${model} timed out`);
    } else {
      console.log(`Model ${model} failed:`, error.message);
    }
    return null;
  }
}

/**
 * Try to get a response from OpenRouter using multiple models with fallback
 * Uses parallel requests for first 3 models for faster response
 */
export async function getAIResponse(
  messages: ChatMessage[],
  onModelUsed?: (model: string) => void
): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('OpenRouter API key not configured. Add EXPO_PUBLIC_OPENROUTER_API_KEY to your .env file.');
  }

  // Prepare messages with system prompt
  const fullMessages: ChatMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages,
  ];

  // Try first 3 models in parallel for speed
  const parallelModels = FREE_MODELS.slice(0, 3);
  const parallelResults = await Promise.all(
    parallelModels.map((model) => tryModel(model, fullMessages, apiKey))
  );

  // Check if any parallel model succeeded
  for (let i = 0; i < parallelResults.length; i++) {
    if (parallelResults[i]) {
      if (onModelUsed) {
        onModelUsed(parallelModels[i]);
      }
      return parallelResults[i]!;
    }
  }

  // Try remaining models sequentially
  const remainingModels = FREE_MODELS.slice(3);
  for (const model of remainingModels) {
    const result = await tryModel(model, fullMessages, apiKey);
    if (result) {
      if (onModelUsed) {
        onModelUsed(model);
      }
      return result;
    }
  }

  throw new Error('All AI models are currently unavailable. Please try again in a moment.');
}

/**
 * Quick AI response for home page widget
 */
export async function getQuickAIResponse(prompt: string): Promise<string> {
  return getAIResponse([{ role: 'user', content: prompt }]);
}

/**
 * Get a friendly model name for display
 */
export function getModelDisplayName(model: string): string {
  const modelNames: Record<string, string> = {
    'google/gemini-2.0-flash-exp:free': 'Gemini Flash',
    'google/gemini-exp-1206:free': 'Gemini Exp',
    'nousresearch/nous-capybara-7b:free': 'Capybara',
    'mistralai/mistral-7b-instruct:free': 'Mistral',
    'huggingfaceh4/zephyr-7b-beta:free': 'Zephyr',
    'openchat/openchat-7b:free': 'OpenChat',
    'meta-llama/llama-3.2-3b-instruct:free': 'Llama',
    'google/gemma-2-9b-it:free': 'Gemma 2',
    'google/gemma-7b-it:free': 'Gemma',
    'gryphe/mythomist-7b:free': 'MythoMist',
    'undi95/toppy-m-7b:free': 'Toppy',
  };
  return modelNames[model] || 'AI';
}
