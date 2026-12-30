import { createAuthClient } from "better-auth/react";

const baseURL = (
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  "https://pizzahub-server-new-git-main-hello-game.vercel.app"
).replace(/\/+$/, "");

export const authClient = createAuthClient({
  baseURL,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;
