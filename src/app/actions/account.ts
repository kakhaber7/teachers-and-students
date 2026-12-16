"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { clearSession, createSession, requireUser } from "@/lib/auth";
import { createUser, getUserByEmail, updateUser } from "@/lib/db";
import { fail, loginSchema, parseForm, profileSchemas, signupSchema, type FormState } from "@/lib/forms";
import { getI18n, LOCALE_COOKIE } from "@/lib/i18n";

/** Only allows paths inside this site, so a crafted link cannot send people elsewhere. */
function safePath(value: FormDataEntryValue | null) {
  return typeof value === "string" && /^\/(?![/\\])/.test(value) ? value : "/dashboard";
}

export async function signup(_: FormState, data: FormData): Promise<FormState> {
  const { values, failure } = await parseForm(signupSchema, data);
  if (failure) return failure;
  const { password, ...profile } = values;
  const user = await createUser({ ...profile, passwordHash: await bcrypt.hash(password, 10) });
  if (!user) return fail("emailTaken", "email");
  await createSession(user);
  redirect(safePath(data.get("next")));
}

export async function login(_: FormState, data: FormData): Promise<FormState> {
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
