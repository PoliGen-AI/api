import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { client, db } from "../db";
import { openAPI } from "better-auth/plugins";
import { isValidEmailDomain, getEmailDomainError } from "../utils/validate-email-domain";

export const auth = betterAuth({
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }
  },
  emailAndPassword: {
    enabled: true
  },
  database: mongodbAdapter(db, { client }),
  plugins: [
    openAPI()
  ],
  trustedOrigins: ['http://localhost:3000'],
  hooks: {
    beforeSignUp: async ({ user }) => {
      const email = user.email;
      if (email && !isValidEmailDomain(email)) {
        throw new Error(getEmailDomainError().error);
      }
      return user;
    },
    beforeSignIn: async ({ user }) => {
      const email = user.email;
      if (email && !isValidEmailDomain(email)) {
        throw new Error(getEmailDomainError().error);
      }
      return user;
    }
  }
})