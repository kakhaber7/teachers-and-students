import { redirect } from "next/navigation";
import { createSession, rememberGoogleSignup, safePath } from "@/lib/auth";
import { getUserByEmail, getUserByGoogleId } from "@/lib/db";
import { finishGoogleLogin, googleEnabled } from "@/lib/google";

export async function GET(request: Request) {
  if (!googleEnabled()) redirect("/login");
  const account = await finishGoogleLogin(request);
  if (!account) {
    // Pressing Cancel at Google is not an error.
    const cancelled = new URL(request.url).searchParams.get("error") === "access_denied";
    redirect(cancelled ? "/login" : "/login?error=google");
  }
  const { next, ...google } = account;
  const user = await getUserByGoogleId(google.googleId);
  if (user) {
    await createSession(user);
    redirect(safePath(next));
  }
  // Sign-up does not check that people own their email address. Linking here would let
  // someone register another person's address and wait for them to arrive through Google.
  if (await getUserByEmail(google.email)) redirect("/login?error=googlePassword");
  await rememberGoogleSignup(google);
  redirect(`/signup?google=1&next=${encodeURIComponent(safePath(next))}`);
}
