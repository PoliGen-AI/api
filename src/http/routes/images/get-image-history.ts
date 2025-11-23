import type { FastifyInstance } from "fastify";
import { auth } from "../../../lib/auth";
import { db } from "../../../db";

export function getImageHistoryRoute(app: FastifyInstance) {
  app.get('/api/images/history', async(request, reply) => {
    try {
      const user = await auth.api.getSession({
        headers: request.headers
      })

      if(!user) {
        return reply.status(401).send({
          message: 'Unauthorized'
        })
      }

      const images = await db
        .collection('images')
        .find({ userId: user.user.id })
        .sort({ createdAt: -1 })
        .toArray()

      return reply.send({
        success: true,
        data: images.map(image => ({
          id: image._id.toString(),
          prompt: image.prompt,
          imageUrl: image.imageUrl,
          createdAt: image.createdAt,
        })),
      })
    } catch (error) {
      app.log.error(`Error getting image history: ${error}`)
      return reply.status(500).send({
        success: false,
        error: 'Failed to get image history',
        code: 'GET_IMAGE_HISTORY_ERROR',
      })
    }
  })
}
