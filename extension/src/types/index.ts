export interface Message {
  type: "PROCESS_PDF" | "OPEN_VIEWER" | "GET_STORAGE" | "SET_STORAGE" | "CLEAR_STORAGE" | "HEALTH_CHECK";
  fileName?: string;
  data?: unknown;
  key?: string;
  value?: unknown;
}

export interface ProcessResponse {
  success: boolean;
  message?: string;
  error?: string;
  data?: unknown;
}

export interface PDFMetadata {
  id: string;
  fileName: string;
  timestamp: number;
  size: number;
  pageCount?: number;
}

export interface CachedPDF extends PDFMetadata {
  buffer: ArrayBuffer;
}
