import "server-only";
// Everything about "who is logged in". Pages call requireUser(); it sends strangers to /sign-in.
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

const COOKIE = "navicare_session";
const SEVEN_DAYS = 7 * 24 * 60 * 60; // seconds

// Distinguishes a real session-store failure from Next.js request-time suspension.
export class AuthDatabaseError extends Error {
  constructor(readonly originalError: unknown) {
    super("The authentication database could not be reached.");
    this.name = "AuthDatabaseError";
  }
}

// Called after a wallet proves ownership. Creates a session row and gives the browser its cookie.
export async function startSession(userId: string) {
  const token = randomBytes(32).toString("hex"); // long random secret, impossible to guess
  await prisma.session.create({
    data: { token, userId, expiresAt: new Date(Date.now() + SEVEN_DAYS * 1000) },
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, // JavaScript in the page can never read this cookie
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SEVEN_DAYS,
  });
}

// The logged-in user, or null.
export async function getUser() {
  // Keep this outside the database try/catch. With Cache Components, cookies()
  // suspends prerendering until a request arrives; that signal must reach Suspense.
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  let session;
  try {
    session = await prisma.session.findUnique({ where: { token }, include: { user: true } });
  } catch (error) {
    throw new AuthDatabaseError(error);
  }
  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
}

// Use at the top of any protected page or layout.
export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/sign-in");
  return user;
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await prisma.session.deleteMany({ where: { token } });
  jar.delete(COOKIE);
}
