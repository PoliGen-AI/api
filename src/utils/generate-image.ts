import { useGemini } from "../lib/gemini";
import { enhanceEducationalPrompt } from "./validate-educational-prompt";

export interface GenerateImageOptions {
  prompt: string;
  size?: "1024x1024" | "1792x1024" | "1024x1792";
  model?: "gemini-3-pro-image" | "gemini-2.5-flash-image";
  quality?: "standard" | "hd";
}

export interface GeneratedImage {
  imageBuffer: Buffer;
  revisedPrompt?: string;
}

export async function generateImage(options: GenerateImageOptions): Promise<GeneratedImage> {
  const client = useGemini()
  const { prompt, model = "gemini-3-pro-image-preview" } = options

  if(!prompt || prompt.trim().length === 0) {
    throw new Error("Prompt cannot be empty")
  }

  // Enhance prompt with educational restrictions
  const enhancedPrompt = enhanceEducationalPrompt(prompt)

  try {
    const response = await client.models.generateContent({
      model,
      contents: enhancedPrompt,
    })

    if(!response.candidates || response.candidates.length === 0) {
      throw new Error("No image generated")
    }

    const candidate = response.candidates[0]
    if(!candidate || !candidate.content || !candidate.content.parts) {
      throw new Error("Invalid response format")
    }

    // Find the image part in the response
    let imageBuffer: Buffer | null = null
    let revisedPrompt: string | undefined

    for (const part of candidate.content.parts) {
      if (part.text) {
        revisedPrompt = part.text
      } else if (part.inlineData && part.inlineData.data) {
        // Convert base64 to Buffer
        imageBuffer = Buffer.from(part.inlineData.data, "base64")
      }
    }

    if (!imageBuffer) {
      throw new Error("No image data found in response")
    }

    return {
      imageBuffer,
      revisedPrompt,
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Gemini API error: ${error.message}`)
    }
    throw new Error(`Failed to generate image: ${error}`)
  }
}