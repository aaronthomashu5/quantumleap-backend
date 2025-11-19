/**
 * POST /api/auth/refresh
 * Refreshes an access token using a refresh token
 */

import { verifyToken, generateAccessToken } from '@/lib/auth';
import { successResponse, errorResponse, unauthorized } from '@/lib/api-response';

export async function POST(request: Request) {
  try {
    const body = await request.json() as { refreshToken?: string };
    const { refreshToken } = body;

    if (!refreshToken) {
      return errorResponse('Refresh token is required', 'MISSING_TOKEN', 400);
    }    // Verify the refresh token
    const payload = await verifyToken(refreshToken);
    
    // Generate new access token
    const newAccessToken = await generateAccessToken({
      userId: payload.userId,
      email: payload.email,
    });
    
    return successResponse({
      accessToken: newAccessToken,
      expiresIn: 600000, // 10 minutes
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    return unauthorized('Invalid or expired refresh token');
  }
}
