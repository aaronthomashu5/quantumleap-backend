/**
 * POST /api/generate-image
 * Generates images using Imagen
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
    const rateLimit = checkRateLimit(payload.userId, RateLimits.IMAGE_GEN);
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
    const body = await request.json() as { prompt?: string; aspectRatio?: string; numberOfImages?: number };
    const { prompt, aspectRatio = '1:1', numberOfImages = 1 } = body;
    
    if (!prompt) {
      return errorResponse('Prompt is required', 'MISSING_PROMPT', 400);
    }
    
    // Call Imagen API
    const response = await geminiClient.models.generateImages({
      model: Models.IMAGEN,
      prompt,
      config: {
        numberOfImages,
        outputMimeType: 'image/png',
        aspectRatio,
      },
    });
    
    if (!response.generatedImages || response.generatedImages.length === 0) {
      return errorResponse('No image generated', 'NO_IMAGE', 500);
    }
    
    const firstImage = response.generatedImages[0];
    if (!firstImage?.image?.imageBytes) {
      return errorResponse('Invalid image data', 'INVALID_IMAGE', 500);
    }
    
    const base64ImageBytes = firstImage.image.imageBytes;
    const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
    
    return successResponse({ imageUrl });
  } catch (error: any) {
    console.error('Image generation error:', error);
    return errorResponse(
      error.message || 'Failed to generate image',
      'IMAGE_GENERATION_ERROR',
      500
    );
  }
}
