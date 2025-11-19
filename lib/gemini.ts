/**
 * Google Gemini API Client
 * Centralized client for all Gemini interactions
 */

import { GoogleGenAI } from '@google/genai';

if (!process.env.GEMINI_API_KEY) {
  console.warn('GEMINI_API_KEY not found in environment variables');
}

export const geminiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
});

export const Models = {
  FLASH: 'gemini-2.0-flash-exp',
  PRO: 'gemini-2.0-flash-thinking-exp-1219',
  IMAGEN: 'imagen-3.0-generate-001',
  VEO: 'veo-2.0-generate-exp-001',
};

// System instructions for different use cases
export const SystemInstructions = {
  MARKETING_ASSISTANT: `You are QuantumLeap, an expert marketing assistant. You have access to tools to get Google Analytics and GTM data, and to generate marketing suggestions. Use these tools to answer the user's questions. When a tool provides data, present it to the user and add a brief summary or insight. If the user provides files (images, audio, video) as context, analyze them in your response.`,
  
  OPUS_REVIEWER: `You are 'Opus', an advanced AI marketing campaign review system. Your task is to analyze campaign proposals and provide a clear, structured review. Your response MUST be a valid JSON object with the following schema: { "status": "Approved" | "Changes Requested", "rationale": "A detailed explanation for your decision, including analysis of creative assets if provided, formatted as Markdown." }. Be critical but fair in your assessment.`,
};
