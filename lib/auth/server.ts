import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  SessionUser,
  UserRole,
  verifySessionToken,
} from "./session";
import { getUserByEmail, upsertGoogleUser } from "@/lib/db/queries";

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function requireAdmin(): Promise<
  { session: SessionUser; response: null } | { session: null; response: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return {
      session: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (session.role !== "admin") {
    return {
      session: null,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { session, response: null };
}

function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAIL ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email: string): boolean {
  return getAdminEmails().includes(email.trim().toLowerCase());
}

export interface GoogleProfile {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}

export async function resolveGoogleLogin(
  profile: GoogleProfile
): Promise<{ user: SessionUser } | { error: "not_allowed" }> {
  const email = profile.email.toLowerCase();
  const admin = isAdminEmail(email);

  if (!admin) {
    try {
      const existing = await getUserByEmail(email);
      if (!existing) return { error: "not_allowed" };
    } catch (error) {
      console.error("User lookup failed during Google login:", error);
      return { error: "not_allowed" };
    }
  }

  const role: UserRole = admin ? "admin" : "user";

  let id = profile.sub;
  try {
    const dbUser = await upsertGoogleUser({
      email,
      name: profile.name || email.split("@")[0],
      picture: profile.picture ?? null,
      role,
    });
    id = dbUser.id;
  } catch (error) {
    console.error("Failed to upsert Google user:", error);
  }

  return {
    user: {
      id,
      email,
      name: profile.name || email.split("@")[0],
      role,
      picture: profile.picture,
    },
  };
}
