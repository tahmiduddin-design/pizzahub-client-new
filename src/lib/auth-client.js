import { createAuthClient } from "better-auth/react";

const envUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL;
const baseURL =
  envUrl && envUrl.startsWith("http")
    ? envUrl
    : "https://pizzahub-client-new-8o4y-git-main-hello-game.vercel.app";

export const authClient = createAuthClient({
  baseURL,
});

export const { signIn, signUp, signOut, useSession } = authClient;
