import { authClient } from "./auth-client";

const rawBaseUrl =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "https://pizzahub-server-new-git-main-hello-game.vercel.app";

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

async function parseError(res) {
  const body = await res.json().catch(() => ({}));
  return new Error(body.message || `Request failed (${res.status})`);
}

// Public Express API call (no auth token).
export async function publicFetch(path, options = {}) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const res = await fetch(`${API_BASE_URL}${cleanPath}`, options);
  if (!res.ok) throw await parseError(res);
  return res.json();
}

// Authenticated Express API call: mints a short-lived Better Auth JWT
// via the JWT plugin (authClient.token()) and sends it as a Bearer
// token. The Express server verifies it against the JWKS endpoint
// and always re-reads the user (role/plan/blocked) from MongoDB.
export async function authFetch(path, options = {}) {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new Error("Your session has expired. Please sign in again.");
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const res = await fetch(`${API_BASE_URL}${cleanPath}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "content-type": "application/json" }),
      Authorization: `Bearer ${data.token}`,
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw await parseError(res);
  return res.json();
}

// Uploads an image file to Express, which proxies it to ImgBB with the
// server-side IMGBB_API_KEY. Returns the hosted image URL.
export async function uploadImageToImgBB(file) {
  const form = new FormData();
  form.append("image", file);
  const result = await authFetch("/api/uploads/imgbb", {
    method: "POST",
    body: form,
  });
  return result.url;
}
