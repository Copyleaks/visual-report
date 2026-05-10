export interface ImageDetectionResponseResult {
  model: string;
  result: ImageDetectionResult;
  summary: ImageDetectionSummary;
  imageInfo: ImageDetectionImageInfo;
  scannedDocument: ImageDetectionScannedDocument;
  error?: ImageDetectionErrorInfo;
}

export interface ImageDetectionErrorInfo {
  type: string;
  id: string;
  code: number;
  message: string;
}

export interface ImageDetectionResult {
  starts: number[];
  lengths: number[];
  labels?: number[];
}

interface ImageDetectionSummary {
  human: number;
  ai: number;
}

interface ImageDetectionImageInfo {
  shape: ImageDetectionImageSizes;
  metadata?: ImageDetectionImageMetadata;
}

export interface ImageDetectionImageSizes {
  height: number;
  width: number;
  size: string;
}

interface ImageDetectionImageMetadata {
  issuedTime?: string;
  issuedBy?: string;
  appOrDeviceUsed?: string;
  contentSummary?: string;
}

interface ImageDetectionScannedDocument {
  documentName: string;
  scannedTime: string;
}
