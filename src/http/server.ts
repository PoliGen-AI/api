import fastifyCors from "@fastify/cors";
import fastify from "fastify";
import { authRoutes } from "./routes/auth";
import { generateImageRoute } from "./routes/images/generate-image";
import { getImageDetailsRoute } from "./routes/images/get-image-details";
import { getImageHistoryRoute } from "./routes/images/get-image-history";
import { deleteImageRoute } from "./routes/images/delete-image";
import { getUserStatsRoute } from "./routes/user/analystics";

const app = fastify()

app.register(fastifyCors, {
  origin: '*'
})

app.register(authRoutes)
app.register(generateImageRoute)
app.register(getImageDetailsRoute)
app.register(getImageHistoryRoute)
app.register(deleteImageRoute)
app.register(getUserStatsRoute)

app.listen({ port: 4000 }).then(() => {
  console.log("HTTP server running on port 4000")
})