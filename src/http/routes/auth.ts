import type { FastifyInstance } from "fastify";
import { auth } from "../../lib/auth";
import { isValidEmailDomain, getEmailDomainError } from "../../utils/validate-email-domain";

export async function authRoutes(app: FastifyInstance) {
  app.route({ method: ["GET", 'POST'], url: '/api/auth/*', async handler(request, reply) {
    try {
      // Construct request URL
      const url = new URL(request.url, `http://${request.headers.host}`);
      
      // Check if this is a signup or login request that requires email validation
      const isSignUp = url.pathname.includes('/sign-up') || url.pathname.includes('/signup');
      const isSignIn = url.pathname.includes('/sign-in') || url.pathname.includes('/signin');
      
      // Validate email domain for signup and login
      if ((isSignUp || isSignIn) && request.body) {
        let body: any;
        
        // Parse request body
        if (typeof request.body === 'string') {
          try {
            body = JSON.parse(request.body);
          } catch {
            body = request.body;
          }
        } else {
          body = request.body;
        }
        
        // Extract email from body (check common field names)
        const email = body?.email || body?.identifier;
        
        if (email) {
          if (!isValidEmailDomain(email)) {
            return reply.status(403).send(getEmailDomainError());
          }
        }
      }
      
      // Convert Fastify headers to standard Headers object
      const headers = new Headers();
      Object.entries(request.headers).forEach(([key, value]) => {
        if (value) headers.append(key, value.toString());
      });
      // Create Fetch API-compatible request
      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        body: request.body ? JSON.stringify(request.body) : undefined,
      });
      // Process authentication request
      const response = await auth.handler(req);
      // Forward response to client
      reply.status(response.status);
      response.headers.forEach((value, key) => reply.header(key, value));
      reply.send(response.body ? await response.text() : null);
    } catch (error) {
      app.log.error("Authentication Error:");
      reply.status(500).send({ 
        error: "Internal authentication error",
        code: "AUTH_FAILURE"
      });
    }
  }})
}