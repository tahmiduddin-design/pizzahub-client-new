import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { APIError } from "better-auth/api";
import { db, mongoClient } from "./mongodb";

// Only these roles may ever be chosen at signup. "admin" is deliberately
// absent: admin accounts must be created/promoted directly in the database.
const ALLOWED_SIGNUP_ROLES = ["customer", "vendor"];

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,

  // Passing `client` enables transactions, which require a replica set
  // (e.g. MongoDB Atlas). Leave MONGODB_USE_TRANSACTIONS=false on a
  // standalone local mongod.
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
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  // JWT plugin: exposes GET /api/auth/jwks (public keys) and
  // GET /api/auth/token (a JWT for the signed-in user). The Express
  // server in ../server verifies those JWTs against the JWKS endpoint.
  plugins: [jwt()],

  user: {
    // User documents live in the `users` collection (shared with the
    // Express server, which reads roles/plans from there).
    modelName: "users",
    additionalFields: {
      role: {
        // Enum type: Better Auth rejects any value outside this list,
        // so "admin" can never be set through signup.
        type: ALLOWED_SIGNUP_ROLES,
        required: false,
        defaultValue: "customer",
        input: true,
      },
      // Server-owned fields: users can never set these on signup/update.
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
        // Defense in depth on top of the enum above: runs for every
        // signup path (email/password and Google) before the insert.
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
