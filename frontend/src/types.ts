export type DocStatus = 'uploading' | 'processing' | 'completed' | 'failed';

export type Document = {
  fileId: string;
  filename: string;
  sizeBytes: number;
  status: DocStatus;
  chunkCount?: number;
  uploadedAt: number;
  error?: string;
};

export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  timestamp: number;
  error?: boolean;
};
