import type { FastifyInstance } from "fastify";
import { auth } from "../../../lib/auth";
import { generateImage } from "../../../utils/generate-image";
import { uploadImage } from "../../../utils/upload-image";
import { db } from "../../../db";
import { isEducationalPrompt, getPromptValidationError } from "../../../utils/validate-educational-prompt";

export function generateImageRoute(app: FastifyInstance) {
  app.post('/api/images/generate', async(request, reply) => {
    try {
      const user = await auth.api.getSession({
        headers: request.headers
      })
  
      if(!user) {
        return reply.status(401).send({
          message: 'Unauthorized'
        })
      }
  
      const { prompt, size, quality } = request.body as any
  
      if(!prompt || prompt.trim().length === 0) {
        return reply.status(400).send({
          message: 'Prompt is required'
        })
      }

      // Validate prompt is educational and related to math, chemistry, or physics
      const validation = isEducationalPrompt(prompt.trim())
      if (!validation.valid) {
        console.log(`Invalid prompt: ${validation.reason}`)
        const error = getPromptValidationError(validation.reason || 'Invalid prompt')
        return reply.status(400).send({
          success: false,
          ...error
        })
      }
  
      const generatedImage = await generateImage({
        prompt: prompt.trim(),
        size,
        quality,
      })
  
      // Gemini returns image as Buffer directly, no need to download
      const uploadResult = await uploadImage(generatedImage.imageBuffer, user.user.id, prompt)
  
      const imageDocument = {
        userId: user.user.id,
        prompt: prompt.trim(),
        imageUrl: uploadResult.url,
        createdAt: new Date(),
      }
  
      const savedImage = await db.collection('images').insertOne(imageDocument)
  
      return reply.send({
        success: true,
        data: {
          id: savedImage.insertedId.toString(),
          prompt: imageDocument.prompt,
          imageUrl: imageDocument.imageUrl,
          revisedPrompt: generatedImage.revisedPrompt,
          createdAt: imageDocument.createdAt,
        },
      })
    } catch (error) {
      console.log(`Error generating image: ${error}`)
      return reply.status(500).send({
        success: false,
        error: 'Failed to generate image',
        code: 'GENERATE_IMAGE_ERROR',
      })
    }
  })
}