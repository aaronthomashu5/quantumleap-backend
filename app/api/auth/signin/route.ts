/**
 * POST /api/auth/signin
 * Simulates OAuth sign-in and returns mock tokens
 * In production, implement real Google OAuth flow
 */

import { generateAccessToken, generateRefreshToken } from '@/lib/auth';
import { successResponse, errorResponse } from '@/lib/api-response';

export async function POST(request: Request) {
  try {
    // In production, this would:
    // 1. Redirect to Google OAuth consent screen
    // 2. Handle callback with authorization code
    // 3. Exchange code for real tokens
    // 4. Store user info in database
    
    // For now, generate mock tokens
    const mockUserId = `user_${Date.now()}`;
    const mockEmail = 'demo@quantumleap.ai';
    
    const accessToken = await generateAccessToken({
      userId: mockUserId,
      email: mockEmail,
    });
    
    const refreshToken = await generateRefreshToken({
      userId: mockUserId,
      email: mockEmail,
    });
    
    return successResponse({
      accessToken,
      refreshToken,
      expiresIn: 600000, // 10 minutes in ms
      tokenType: 'Bearer',
    });
  } catch (error) {
    console.error('Sign-in error:', error);
    return errorResponse(
      'Authentication failed',
      'AUTH_ERROR',
      500
    );
  }
}
