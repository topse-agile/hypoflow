import { cookies } from "next/headers";
import { getIronSession, type SessionOptions } from "iron-session";

export type SessionData = {
  userId?: string;
  name?: string;
  isAdmin?: boolean;
};

export const sessionOptions: SessionOptions = {
  password:
    process.env.SESSION_PASSWORD ||
    "fallback-dev-password-change-me-please-1234567890",
  cookieName: "hypoflow_session",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  },
};

export async function getSession() {
  return getIronSession<SessionData>(cookies(), sessionOptions);
}

// Returns the logged-in user or null. Use in server components / actions.
export async function getCurrentUser() {
  const session = await getSession();
  if (!session.userId) return null;
  return {
    id: session.userId,
    name: session.name ?? "",
    isAdmin: session.isAdmin ?? false,
  };
}
