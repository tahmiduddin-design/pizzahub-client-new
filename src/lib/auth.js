import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";
import { db, mongoClient } from "./mongodb";

const ALLOWED_SIGNUP_ROLES = ["customer", "vendor"];

const baseURL = (process.env.BETTER_AUTH_URL || "").replace(/\/+$/, "") || undefined;
const clientURL = (process.env.NEXT_PUBLIC_APP_URL || process.env.CLIENT_URL || "").replace(/\/+$/, "");

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL,

  trustedOrigins: [
    "https://pizzahub-client-new-8o4y-git-main-hello-game.vercel.app",
    "http://localhost:3000",
    ...(clientURL ? [clientURL] : []),
    ...(baseURL ? [baseURL] : []),
  ],

  database: mongodbAdapter(
    db,
    process.env.MONGODB_USE_TRANSACTIONS === "true"
      ? { client: mongoClient }
      : undefined,
  ),

  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },

  plugins: [jwt()],

  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: ALLOWED_SIGNUP_ROLES,
        required: false,
        defaultValue: "customer",
        input: true,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionExpiresAt: {
        type: "date",
        required: false,
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.role && !ALLOWED_SIGNUP_ROLES.includes(user.role)) {
            throw new APIError("BAD_REQUEST", {
              message:
                "Invalid role. Only customer or vendor is allowed on signup.",
            });
          }
          return {
            data: {
              ...user,
              role: user.role ?? "customer",
              isBlocked: false,
              subscriptionPlan: "free",
              subscriptionExpiresAt: null,
            },
          };
        },
      },
    },
  },
});
