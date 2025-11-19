/**
 * POST /api/analyze-image
 * Analyzes images using Gemini vision
 */

import { extractBearerToken, verifyToken } from '@/lib/auth';
import { successResponse, errorResponse, unauthorized } from '@/lib/api-response';
import { checkRateLimit, RateLimits } from '@/lib/rate-limit';
import { geminiClient, Models } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    // Authenticate
    const token = extractBearerToken(request);
    if (!token) {
      return unauthorized('Authentication required');
    }
    
    const payload = await verifyToken(token);
    
    // Rate limiting
    const rateLimit = checkRateLimit(payload.userId, RateLimits.CHAT);
    if (!rateLimit.allowed) {
      const retryAfter = Math.ceil((rateLimit.resetTime - Date.now()) / 1000);
      return new Response(
        JSON.stringify({
          success: false,
          error: {
            message: `Rate limit exceeded. Try again in ${retryAfter} seconds`,
            code: 'RATE_LIMIT_EXCEEDED',
            retryAfter,
          },
        }),
        { status: 429, headers: { 'Retry-After': retryAfter.toString() } }
      );
    }
    
    // Get request body
    const body = await request.json() as { contents?: any };
    const { contents } = body;

    if (!contents) {
      return errorResponse('Contents with image are required', 'MISSING_CONTENTS', 400);
    }    // Call Gemini vision API
    const response = await geminiClient.models.generateContent({
      model: Models.FLASH,
      contents,
      config: {
        temperature: 0.7,
        topP: 0.9,
      },
    });
    
    return successResponse({
      analysis: response.text || 'No analysis generated',
    });
  } catch (error: any) {
    console.error('Image analysis error:', error);
    return errorResponse(
      error.message || 'Failed to analyze image',
      'ANALYSIS_ERROR',
      500
    );
  }
}
