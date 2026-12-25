import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

// jwtClient() adds authClient.token(), which returns a short-lived JWT
// (signed by the server's JWT plugin) that the Express server verifies
// via the JWKS endpoint.
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
