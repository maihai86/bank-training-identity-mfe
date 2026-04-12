export interface ApiError {
  code: string;       // e.g. 'EMAIL_EXISTS', 'INVALID_OTP', 'ACCOUNT_LOCKED'
  message: string;    // Human-readable (Vietnamese)
  details?: Record<string, string>;  // Field-level validation errors
  traceId?: string;   // Correlation ID for support
}

// Common error codes — mirrors backend IAM service error catalog
export const ERROR_CODES = {
  EMAIL_EXISTS:      'EMAIL_EXISTS',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  ACCOUNT_LOCKED:    'ACCOUNT_LOCKED',
  INVALID_OTP:       'INVALID_OTP',
  OTP_EXPIRED:       'OTP_EXPIRED',
  MFA_REQUIRED:      'MFA_REQUIRED',
  KYC_NOT_APPROVED:  'KYC_NOT_APPROVED',
  TOKEN_EXPIRED:     'TOKEN_EXPIRED',
  RATE_LIMITED:      'RATE_LIMITED',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
