import Link from "next/link";
import { notFound } from "next/navigation";
import { Chat } from "@/components/chat";
import { requireUser } from "@/lib/auth";
import { getUserById, openThread } from "@/lib/db";
import { getI18n } from "@/lib/i18n";

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const [{ t }, partner, thread] = await Promise.all([getI18n(), getUserById(id), openThread(user, id)]);
  if (!partner || !thread) notFound();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/messages" className="link text-sm">{t.chat.back}</Link>
      <h1 className="mt-2 mb-5">{partner.name}</h1>
      <Chat key={id} partnerId={id} myId={user.id} initial={thread} labels={t.chat} />
    </div>
  );
}
