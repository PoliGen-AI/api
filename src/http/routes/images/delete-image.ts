import type { FastifyInstance } from "fastify";
import { auth } from "../../../lib/auth";
import { db } from "../../../db";
import { ObjectId } from "mongodb";
import { deleteImage } from "../../../utils/delete-image";

export function deleteImageRoute(app: FastifyInstance) {
  app.delete('/api/images/:id', async(request, reply) => {
    try {
      const user = await auth.api.getSession({
        headers: request.headers
      })

      if(!user) {
        return reply.status(401).send({
          message: 'Unauthorized'
        })
      }

      const { id } = request.params as { id: string }

      if(!id || !ObjectId.isValid(id)) {
        return reply.status(400).send({
          success: false,
          error: 'Invalid image ID',
          code: 'INVALID_IMAGE_ID',
        })
      }

      const image = await db
        .collection('images')
        .findOne({ 
          _id: new ObjectId(id),
          userId: user.user.id 
        })

      if(!image) {
        return reply.status(404).send({
          success: false,
          error: 'Image not found',
          code: 'IMAGE_NOT_FOUND',
        })
      }

      // Delete from Vercel Blob storage
      try {
        await deleteImage(image.imageUrl)
      } catch (error) {
        // Log error but continue with database deletion
        app.log.error(`Error deleting image from blob storage: ${error}`)
      }

      // Delete from MongoDB
      await db
        .collection('images')
        .deleteOne({ 
          _id: new ObjectId(id),
          userId: user.user.id 
        })

      return reply.send({
        success: true,
        message: 'Image deleted successfully',
      })
    } catch (error) {
      app.log.error(`Error deleting image: ${error}`)
      return reply.status(500).send({
        success: false,
        error: 'Failed to delete image',
        code: 'DELETE_IMAGE_ERROR',
      })
    }
  })
}

