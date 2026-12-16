import Link from "next/link";
import { logout, setLocale } from "@/app/actions/account";
import { NavLink } from "@/components/nav-link";
import { getCurrentUser } from "@/lib/auth";
import { listConversations } from "@/lib/db";
import { getI18n } from "@/lib/i18n";

function Logo() {
  return (
    <svg aria-hidden viewBox="0 0 32 20" className="h-5 w-8 text-brand" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M1.5 17h29M4 17C6 3 26 3 28 17M11 17V8.2M16 17V6.8M21 17V8.2" />
    </svg>
  );
}

export async function Header() {
  const [{ t, locale }, user] = await Promise.all([getI18n(), getCurrentUser()]);
  const canChat = user !== null && user.role !== "business";
  const unread = canChat
    ? (await listConversations(user)).reduce((sum, conversation) => sum + conversation.unread, 0)
    : 0;
  const other = locale === "ka" ? "en" : "ka";

  return (
    <header className="border-b border-line bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3">
        {t.nav.skip}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 pt-2 lg:pb-2">
        <Link href="/" className="flex items-center gap-2 py-2 text-lg font-bold">
          <Logo />
          TutorBridge
        </Link>
        <nav className="relative order-last flex w-full gap-5 overflow-x-auto [scrollbar-width:none] lg:order-none lg:w-auto">
          <NavLink href="/classes">{t.nav.classes}</NavLink>
          <NavLink href="/teachers">{t.nav.teachers}</NavLink>
          {user && <NavLink href="/dashboard">{t.nav.dashboard}</NavLink>}
          {canChat && (
            <>
              <NavLink href="/timetable">{t.nav.timetable}</NavLink>
              <NavLink href="/messages">
                {t.nav.messages}
                {unread > 0 && (
                  <span className="ml-1.5 rounded-full bg-brand px-1.5 py-0.5 text-xs text-white tabular-nums">
                    {unread}<span className="sr-only"> {t.chat.unread}</span>
                  </span>
                )}
              </NavLink>
            </>
          )}
          {user && <NavLink href="/profile">{t.nav.profile}</NavLink>}
        </nav>
        <div className="ml-auto flex items-center gap-4 text-sm font-semibold">
          <form action={setLocale}>
            <button name="locale" value={other} lang={other} className="py-2 text-muted hover:text-ink">
              {other === "ka" ? "ქართული" : "English"}
            </button>
          </form>
          {user ? (
            <form action={logout}>
              <button className="py-2 text-muted hover:text-ink">{t.nav.logout}</button>
            </form>
          ) : (
            <>
              <Link href="/login" className="py-2 hover:text-brand">{t.nav.login}</Link>
              <Link href="/signup" className="btn hidden sm:inline-flex">{t.nav.signup}</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
