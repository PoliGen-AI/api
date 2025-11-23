import type { FastifyInstance } from "fastify";
import { auth } from "../../../lib/auth";
import { db } from "../../../db";

export function getUserStatsRoute(app: FastifyInstance) {
  app.get('/api/user/stats', async(request, reply) => {
    try {
      const user = await auth.api.getSession({
        headers: request.headers
      })

      if(!user) {
        return reply.status(401).send({
          message: 'Unauthorized'
        })
      }

      const [totalImages, recentImages] = await Promise.all([
        db.collection('images').countDocuments({ userId: user.user.id }),
        db.collection('images')
          .find({ userId: user.user.id })
          .sort({ createdAt: -1 })
          .limit(4)
          .toArray()
      ])

      return reply.send({
        success: true,
        data: {
          totalImages,
          recentImages: recentImages.map(image => ({
            id: image._id.toString(),
            prompt: image.prompt,
            imageUrl: image.imageUrl,
            createdAt: image.createdAt,
          })),
        },
      })
    } catch (error) {
      app.log.error(`Error getting user stats: ${error}`)
      return reply.status(500).send({
        success: false,
        error: 'Failed to get user stats',
        code: 'GET_USER_STATS_ERROR',
      })
    }
  })
}
