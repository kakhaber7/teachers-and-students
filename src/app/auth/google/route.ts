import { redirect } from "next/navigation";
import { safePath } from "@/lib/auth";
import { googleEnabled, startGoogleLogin } from "@/lib/google";

export async function GET(request: Request) {
  if (!googleEnabled()) redirect("/login");
  redirect(await startGoogleLogin(request, safePath(new URL(request.url).searchParams.get("next"))));
}
