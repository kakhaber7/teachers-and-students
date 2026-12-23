import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { z } from "zod";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const jwks = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

const COOKIE = "google_login";
const COOKIE_PATH = "/auth/google";

/** The Google buttons are hidden until both keys are set. */
export const googleEnabled = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

/** Must match an authorized redirect URI in the Google console exactly. */
const redirectUri = (request: Request) => new URL("/auth/google/callback", request.url).href;

const loginSchema = z.object({ state: z.string(), nonce: z.string(), verifier: z.string(), next: z.string() });
const claimsSchema = z.object({
  sub: z.string().min(1),
  email: z.string().toLowerCase().pipe(z.email()),
  email_verified: z.literal(true),
  nonce: z.string(),
  name: z.string().default(""),
});

/** Remembers this login attempt in a cookie and returns Google's address for it. */
export async function startGoogleLogin(request: Request, next: string) {
  const random = () => randomBytes(32).toString("base64url");
  const login = { state: random(), nonce: random(), verifier: random(), next };
  (await cookies()).set(COOKIE, JSON.stringify(login), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: COOKIE_PATH,
    maxAge: 60 * 10,
  });
  return `${AUTH_URL}?${new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(request),
    response_type: "code",
    scope: "openid email profile",
    state: login.state,
    nonce: login.nonce,
    code_challenge: createHash("sha256").update(login.verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  })}`;
}

/** The verified Google account behind a callback request, or null when any check fails. */
export async function finishGoogleLogin(request: Request) {
  const jar = await cookies();
  const cookie = jar.get(COOKIE)?.value;
  jar.delete({ name: COOKIE, path: COOKIE_PATH });
  const params = new URL(request.url).searchParams;
  const code = params.get("code");
  try {
    const login = loginSchema.parse(JSON.parse(cookie ?? "null"));
    if (!code || params.get("state") !== login.state) return null;
    const response = await fetch(TOKEN_URL, {
      method: "POST",
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri(request),
        grant_type: "authorization_code",
        code,
        code_verifier: login.verifier,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Google token endpoint answered ${response.status}`);
    const { id_token } = z.object({ id_token: z.string() }).parse(await response.json());
    const { payload } = await jwtVerify(id_token, jwks, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: process.env.GOOGLE_CLIENT_ID!,
      algorithms: ["RS256"],
    });
    const claims = claimsSchema.parse(payload);
    if (claims.nonce !== login.nonce) return null;
    return { googleId: claims.sub, email: claims.email, name: claims.name, next: login.next };
  } catch (error) {
    console.error("Google sign-in failed:", error instanceof Error ? error.message : error);
    return null;
  }
}
