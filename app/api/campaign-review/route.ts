/**
 * POST /api/campaign-review
 * Reviews campaigns using Opus (Gemini)
 */

import { extractBearerToken, verifyToken } from '@/lib/auth';
import { successResponse, errorResponse, unauthorized } from '@/lib/api-response';
import { checkRateLimit, RateLimits } from '@/lib/rate-limit';
import { geminiClient, Models, SystemInstructions } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    // Authenticate
    const token = extractBearerToken(request);
    if (!token) {
      return unauthorized('Authentication required');
    }
    
    const payload = await verifyToken(token);
    
    // Rate limiting
    const rateLimit = checkRateLimit(payload.userId, RateLimits.CAMPAIGN_REVIEW);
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
    const body = await request.json() as { campaignData?: any; creativeAssets?: any[] };
    const { campaignData, creativeAssets = [] } = body;
    
    if (!campaignData) {
      return errorResponse('Campaign data is required', 'MISSING_CAMPAIGN_DATA', 400);
    }
    
    // Build prompt
    const textPrompt = `Campaign Details:
- Client: ${campaignData.clientName}
- Campaign: ${campaignData.campaignName}
- Target Audience: ${campaignData.targetAudience}
- Budget: $${campaignData.budget.toLocaleString()}

Please analyze the campaign details and the provided creative assets.`;
    
    const contents = {
      parts: [
        ...creativeAssets,
        { text: textPrompt },
      ],
    };
    
    // Call Gemini API
    const response = await geminiClient.models.generateContent({
      model: Models.FLASH,
      contents,
      config: {
        systemInstruction: SystemInstructions.OPUS_REVIEWER,
        responseMimeType: 'application/json',
        temperature: 0.7,
        topP: 0.9,
      },
    });
    
    // Parse JSON response
    const jsonString = (response.text || '{}').trim();
    let reviewResult;
    
    try {
      reviewResult = JSON.parse(jsonString);
    } catch (parseError) {
      console.error('Failed to parse Opus response:', jsonString);
      return errorResponse(
        'Invalid response format from AI',
        'INVALID_RESPONSE',
        500
      );
    }
    
    // Validate response format
    if (!reviewResult.status || !reviewResult.rationale) {
      return errorResponse(
        'Invalid review format',
        'INVALID_REVIEW',
        500
      );
    }
    
    return successResponse(reviewResult);
  } catch (error: any) {
    console.error('Campaign review error:', error);
    return errorResponse(
      error.message || 'Failed to review campaign',
      'REVIEW_ERROR',
      500
    );
  }
}
