import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { openThread, sendMessage } from "@/lib/db";

type Context = { params: Promise<{ id: string }> };

const bodySchema = z.object({ text: z.string().trim().min(1).max(2000) });
const problem = (status: number) => Response.json({ error: true }, { status });

export async function GET(_: Request, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return problem(401);
  const thread = await openThread(user, (await params).id);
  return thread ? Response.json(thread) : problem(403);
}

export async function POST(request: Request, { params }: Context) {
  const user = await getCurrentUser();
  if (!user) return problem(401);
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return problem(400);
  const { id } = await params;
  if (!(await sendMessage(user, id, body.data.text))) return problem(403);
  return Response.json(await openThread(user, id));
}
