import { createAuthClient } from "better-auth/react";

const fallbackURL =
  "https://pizzahub-server-new-git-main-hello-game.vercel.app";

const envURL = process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.trim();

let baseURL = fallbackURL;

try {
  const parsedURL = new URL(envURL || fallbackURL);

  if (parsedURL.protocol === "https:" || parsedURL.protocol === "http:") {
    baseURL = parsedURL.origin;
  }
} catch {
  baseURL = fallbackURL;
}

export const authClient = createAuthClient({
  baseURL,
  fetchOptions: {
    credentials: "include",
  },
});

export const { signIn, signUp, signOut, useSession } = authClient;