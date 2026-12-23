"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  clearGoogleSignup, clearSession, createSession, getGoogleSignup, requireUser, safePath,
} from "@/lib/auth";
import { createUser, getUserByEmail, updateUser } from "@/lib/db";
import {
  fail, googleSignupSchema, loginSchema, parseForm, profileSchemas, signupSchema, type FormState,
} from "@/lib/forms";
import { getI18n, LOCALE_COOKIE } from "@/lib/i18n";
import { isRateLimited } from "@/lib/rate-limit";

/** Login and sign-up are counted separately, per IP address. Vercel sets this header itself. */
async function tooMany(route: "login" | "signup") {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return isRateLimited(`${route}:${ip}`);
}

export async function signup(_: FormState, data: FormData): Promise<FormState> {
  if (await tooMany("signup")) return fail("tooMany");
  const { values, failure } = await parseForm(signupSchema, data);
  if (failure) return failure;
  const { password, ...profile } = values;
  const user = await createUser({ ...profile, passwordHash: await bcrypt.hash(password, 10) });
  if (!user) return fail("emailTaken", "email");
  await createSession(user);
  redirect(safePath(data.get("next")));
}

/** Finishes a sign-up that started with Google. The email comes from Google, never from the form. */
export async function googleSignup(_: FormState, data: FormData): Promise<FormState> {
  if (await tooMany("signup")) return fail("tooMany");
  const google = await getGoogleSignup();
  if (!google) return fail("googleExpired");
  const { values, failure } = await parseForm(googleSignupSchema, data);
  if (failure) return failure;
  const user = await createUser({ ...values, email: google.email, googleId: google.googleId });
  if (!user) return fail("emailTaken");
  await clearGoogleSignup();
  await createSession(user);
  redirect(safePath(data.get("next")));
}

export async function login(_: FormState, data: FormData): Promise<FormState> {
  if (await tooMany("login")) return fail("tooMany");
  const { values, failure } = await parseForm(loginSchema, data);
  if (failure) return failure;
  const user = await getUserByEmail(values.email);
  if (!user?.passwordHash || !(await bcrypt.compare(values.password, user.passwordHash))) {
    return fail("badLogin");
  }
  await createSession(user);
  redirect(safePath(data.get("next")));
}

export async function logout() {
  await clearSession();
  redirect("/");
}

export async function saveProfile(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser();
  const { values, failure } = await parseForm(profileSchemas[user.role], data);
  if (failure) return failure;
  await updateUser(user.id, values);
  revalidatePath("/", "layout");
  return { ok: (await getI18n()).t.form.saved };
}

export async function setLocale(data: FormData) {
  (await cookies()).set(LOCALE_COOKIE, data.get("locale") === "ka" ? "ka" : "en", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}
