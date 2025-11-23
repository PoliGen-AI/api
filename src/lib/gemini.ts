import { GoogleGenAI } from "@google/genai";

export function useGemini() {
  const apiKey = process.env.GOOGLE_GENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error("GOOGLE_GENAI_API_KEY environment variable is not set");
  }

  const client = new GoogleGenAI({
    apiKey: apiKey,
  });

  return client;
}

