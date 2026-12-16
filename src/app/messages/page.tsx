import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { formatTimestamp } from "@/lib/dates";
import { listConversations } from "@/lib/db";
import { getI18n } from "@/lib/i18n";

export default async function MessagesPage() {
  const user = await requireUser();
  if (user.role === "business") redirect("/dashboard");
  const [{ t }, conversations] = await Promise.all([getI18n(), listConversations(user)]);
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6">{t.chat.title}</h1>
      {conversations.length === 0 ? (
        <p className="empty">{user.role === "teacher" ? t.chat.emptyTeacher : t.chat.emptyStudent}</p>
      ) : (
        <ul className="card divide-y divide-line p-0">
          {conversations.map(({ partner, last, unread }) => (
            <li key={partner.id}>
              <Link href={`/messages/${partner.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-page">
                <span className="min-w-0">
                  <span className="block font-semibold">{partner.name}</span>
                  <span className="block truncate text-sm text-muted">{last?.text ?? t.chat.noMessages}</span>
                </span>
                <span className="shrink-0 text-right text-xs text-muted tabular-nums">
                  {last && formatTimestamp(last.createdAt)}
                  {unread > 0 && <span className="block font-bold text-brand">{unread} {t.chat.unread}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
