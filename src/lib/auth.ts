import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getUserById } from "@/lib/db";
import type { Role, User } from "@/lib/types";

const COOKIE = "session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) {
    throw new Error("Set JWT_SECRET to a random value of at least 32 characters. See .env.example.");
  }
  return new TextEncoder().encode(value);
}

/** Only allows paths inside this site, so a crafted link cannot send people elsewhere. */
export function safePath(value: FormDataEntryValue | null) {
  return typeof value === "string" && /^\/(?![/\\])/.test(value) ? value : "/dashboard";
}

export async function createSession(user: User) {
  const token = await new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

export type GoogleSignup = { googleId: string; email: string; name: string };

const GOOGLE_COOKIE = "google_signup";
const GOOGLE_AUDIENCE = "google-signup";

/** Keeps a verified Google account while its new owner fills in the rest of the sign-up form. */
export async function rememberGoogleSignup(account: GoogleSignup) {
  const token = await new SignJWT(account)
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(GOOGLE_AUDIENCE)
    .setExpirationTime("30m")
    .sign(secret());
  (await cookies()).set(GOOGLE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 30,
  });
}

export async function getGoogleSignup(): Promise<GoogleSignup | null> {
  const token = (await cookies()).get(GOOGLE_COOKIE)?.value;
  if (!token) return null;
  const verified = await jwtVerify<GoogleSignup>(token, secret(), {
    algorithms: ["HS256"],
    audience: GOOGLE_AUDIENCE,
  }).catch(() => null);
  if (!verified) return null;
  const { googleId, email, name } = verified.payload;
  return { googleId, email, name };
}

export async function clearGoogleSignup() {
  (await cookies()).delete(GOOGLE_COOKIE);
}

/** The logged-in user, or null. Cached for the duration of one request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const key = secret();
  // A failed check means an expired or tampered token. Database errors are not hidden here.
  const verified = await jwtVerify(token, key, { algorithms: ["HS256"] }).catch(() => null);
  return verified?.payload.sub ? getUserById(verified.payload.sub) : null;
});

/** Sends visitors to the login page, and users with another role to their dashboard. */
export async function requireUser(): Promise<User>;
export async function requireUser<R extends Role>(role: R): Promise<Extract<User, { role: R }>>;
export async function requireUser(role?: Role): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (role && user.role !== role) redirect("/dashboard");
  return user;
}
