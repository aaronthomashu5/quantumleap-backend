/**
 * POST /api/generate-video
 * Initiates video generation with Veo
 */

import { extractBearerToken, verifyToken } from '@/lib/auth';
import { successResponse, errorResponse, unauthorized } from '@/lib/api-response';
import { checkRateLimit, RateLimits } from '@/lib/rate-limit';
import { geminiClient, Models } from '@/lib/gemini';

// Store video operations (use database in production)
const videoOperations = new Map<string, any>();

export async function POST(request: Request) {
  try {
    // Authenticate
    const token = extractBearerToken(request);
    if (!token) {
      return unauthorized('Authentication required');
    }
    
    const payload = await verifyToken(token);
    
    // Rate limiting
    const rateLimit = checkRateLimit(payload.userId, RateLimits.VIDEO_GEN);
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
    const body = await request.json() as { prompt?: string; aspectRatio?: string };
    const { prompt, aspectRatio = '16:9' } = body;
    
    if (!prompt) {
      return errorResponse('Prompt is required', 'MISSING_PROMPT', 400);
    }
    
    // Start video generation
    const operation = await geminiClient.models.generateVideos({
      model: Models.VEO,
      prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio,
      },
    });
    
    const operationId = operation.name || `video_${Date.now()}`;
    videoOperations.set(operationId, operation);
    
    return new Response(
      JSON.stringify({
        success: true,
        data: {
          operationId,
          message: 'Video generation started',
        },
      }),
      { status: 202 }
    );
  } catch (error: any) {
    console.error('Video generation error:', error);
    return errorResponse(
      error.message || 'Failed to start video generation',
      'VIDEO_GENERATION_ERROR',
      500
    );
  }
}
