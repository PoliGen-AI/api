import OpenAI from "openai";

export function useOpenAI() {
  const openaiClient = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  })

  return openaiClient
}