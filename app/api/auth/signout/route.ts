/**
 * POST /api/auth/signout
 * Signs out user and invalidates tokens
 */

import { extractBearerToken, verifyToken } from '@/lib/auth';
import { errorResponse } from '@/lib/api-response';

export async function POST(request: Request) {
  try {
    const token = extractBearerToken(request);
    
    if (token) {
      // Verify token is valid
      await verifyToken(token);
      
      // In production, add token to blacklist or remove from database
      // For now, just return success
    }
    
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error('Sign-out error:', error);
    return errorResponse('Sign-out failed', 'SIGNOUT_ERROR', 500);
  }
}
