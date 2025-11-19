/**
 * API Response Utilities
 * Standard response formats for the API
 */

export interface ApiResponse<T = any> {
  data?: T;
  error?: {
    message: string;
    code: string;
    details?: any;
  };
  success: boolean;
}

export function successResponse<T>(data: T): Response {
  return Response.json({ success: true, data }, { status: 200 });
}

export function errorResponse(
  message: string,
  code: string,
  status: number = 500,
  details?: any
): Response {
  return Response.json(
    {
      success: false,
      error: { message, code, details },
    },
    { status }
  );
}

export function unauthorized(message: string = 'Unauthorized'): Response {
  return errorResponse(message, 'UNAUTHORIZED', 401);
}

export function badRequest(message: string, details?: any): Response {
  return errorResponse(message, 'BAD_REQUEST', 400, details);
}

export function notFound(message: string = 'Resource not found'): Response {
  return errorResponse(message, 'NOT_FOUND', 404);
}

export function rateLimitExceeded(retryAfter: number = 60): Response {
  return new Response(
    JSON.stringify({
      success: false,
      error: {
        message: `Rate limit exceeded. Try again in ${retryAfter} seconds`,
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter,
      },
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': retryAfter.toString(),
      },
    }
  );
}
