export interface GeminiPart {
  text: string;
}

export interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

export interface GeminiGenerateContentRequest {
  contents: GeminiContent[];
}

export interface GeminiCandidate {
  content: {
    parts: GeminiPart[];
    role: 'model';
  };
  finishReason?: string;
}

export interface GeminiApiError {
  code: number;
  message: string;
  status: string;
}

export interface GeminiGenerateContentResponse {
  candidates?: GeminiCandidate[];
  error?: GeminiApiError;
}
