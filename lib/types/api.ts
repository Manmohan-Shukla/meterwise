export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "MODEL_NOT_FOUND"
  | "REPORT_NOT_FOUND"
  | "RATE_LIMIT_EXCEEDED"
  | "DAILY_BUDGET_EXCEEDED"
  | "AI_UNAVAILABLE"
  | "INTERNAL_ERROR";

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;

  error: {
    code: ApiErrorCode;
    message: string;
    fieldErrors?: Record<string, string[]>;
  };
}

export type ApiResponse<T> =
  | ApiSuccess<T>
  | ApiError;