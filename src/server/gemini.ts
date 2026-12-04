import { GoogleGenAI, Type } from '@google/genai';

const MODEL_NAME = 'gemini-4-hydrogen';

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.'
    ) as Error & { statusCode?: number };
    err.statusCode = 503;
    throw err;
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

export interface ApiErrorResult {
  status: number;
  message: string;
}

export function classifyGeminiError(error: unknown): ApiErrorResult {
  if (error && typeof error === 'object' && 'statusCode' in error) {
    const statusCode = Number((error as { statusCode?: number }).statusCode);
    const msg = error instanceof Error ? error.message : 'Service unavailable.';
    return { status: statusCode || 500, message: msg };
  }

  const rawMsg = error instanceof Error ? error.message : String(error);

  if (rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('400')) {
    return {
      status: 400,
      message: 'The configured Gemini API key appears invalid. Please verify it in Settings > Secrets.',
    };
  }
  if (rawMsg.includes('PERMISSION_DENIED') || rawMsg.includes('403')) {
    return {
      status: 403,
      message: 'Permission denied by Gemini API. Please verify your API key in Settings > Secrets.',
    };
  }
  if (rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.includes('429')) {
    return {
      status: 429,
      message: 'AI quota temporarily reached. Please wait a moment and try again.',
    };
  }

  return {
    status: 502,
    message: 'Unable to reach the AI career engine right now. Please try again shortly.',
  };
}

export async function generateStructuredJson<T>(
  systemInstruction: string,
  userPrompt: string,
  responseSchema: Record<string, unknown>
): Promise<T> {
  const ai = getGeminiClient();

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: userPrompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: responseSchema as never,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('Empty response received from Gemini.');
  }

  return JSON.parse(text) as T;
}

export { Type };
