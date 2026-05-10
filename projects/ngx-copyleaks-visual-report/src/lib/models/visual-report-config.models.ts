export interface IVisualReportEndpointConfig {
  imageUrl?: string;
  imageUrlEndpoint?: string;
  resultsUrl: string;
  progressUrl?: string;
  headers?: Record<string, string>;
}

export interface IVisualReportProgressResponse {
  percents: number;
  status: string;
}

export interface IVisualReportRequestError {
  statusCode: number;
  error?: { code?: number; message?: string };
}
