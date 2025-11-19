/**
 * GET /api/video-status/:operationId
 * Checks video generation status
 */

import { extractBearerToken, verifyToken } from '@/lib/auth';
import { successResponse, errorResponse, unauthorized, notFound } from '@/lib/api-response';

// Import the video operations map from generate-video route
// In production, use a database or Redis
const videoOperations = new Map<string, any>();

export async function GET(
  request: Request,
  { params }: { params: Promise<{ operationId: string }> }
) {
  try {
    // Authenticate
    const token = extractBearerToken(request);
    if (!token) {
      return unauthorized('Authentication required');
    }
    
    await verifyToken(token);
    
    const { operationId } = await params;
    
    if (!operationId) {
      return errorResponse('Operation ID is required', 'MISSING_OPERATION_ID', 400);
    }
    
    // Get operation from map (or database in production)
    const operation = videoOperations.get(operationId);
    
    if (!operation) {
      return notFound('Video operation not found');
    }
    
    // Check if operation has a method to poll status
    if (operation.done) {
      const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
      
      if (videoUri) {
        // In production, download and host the video or return signed URL
        const videoUrl = `${videoUri}&key=${process.env.GEMINI_API_KEY}`;
        
        return successResponse({
          done: true,
          videoUrl,
          progress: 100,
        });
      } else if (operation.error) {
        return successResponse({
          done: true,
          error: operation.error.message || 'Video generation failed',
        });
      }
    }
    
    return successResponse({
      done: false,
      progress: 50, // Estimated progress
    });
  } catch (error: any) {
    console.error('Video status check error:', error);
    return errorResponse(
      error.message || 'Failed to check video status',
      'VIDEO_STATUS_ERROR',
      500
    );
  }
}
