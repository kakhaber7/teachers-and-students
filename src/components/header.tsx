import Link from "next/link";
import { logout, setLocale } from "@/app/actions/account";
import { CalendarIcon, ChatIcon, ClassesIcon, HomeIcon, ProfileIcon, TeacherIcon } from "@/components/icons";
import { Flag } from "@/components/flag";
import { NavLink, PhoneMenu, TabLink } from "@/components/nav-link";
import { getCurrentUser } from "@/lib/auth";
import { countPendingApplications, listConversations } from "@/lib/db";
import { getI18n } from "@/lib/i18n";

function Logo() {
  return (
    <svg aria-hidden viewBox="0 0 32 20" className="h-5 w-8 text-gold sm:h-6 sm:w-9.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M1.5 17h29M4 17C6 3 26 3 28 17M11 17V8.2M16 17V6.8M21 17V8.2" />
    </svg>
  );
}

/** `label` explains the number to screen readers. */
function Badge({ count, label }: { count: number; label: string }) {
  if (count === 0) return null;
  return (
    <span className="relative inline-block min-w-5 rounded-full bg-gold px-1.5 text-center text-xs leading-5 font-bold text-ink tabular-nums">
      {count}
      <span className="sr-only"> {label}</span>
    </span>
  );
}

/**
 * From the `sm` size up, everything is in the header. On phones, signed-in
 * people get their main pages in a bar at the bottom and the rest in a menu.
 */
export async function Header() {
  const [{ t, locale }, user] = await Promise.all([getI18n(), getCurrentUser()]);
  const canChat = user !== null && user.role !== "business";
  const [conversations, pending] = await Promise.all([
    canChat ? listConversations(user) : [],
    user?.role === "teacher" ? countPendingApplications(user.id) : 0,
  ]);
  const unread = conversations.reduce((sum, conversation) => sum + conversation.unread, 0);
  const other = locale === "ka" ? "en" : "ka";
  const otherName = other === "ka" ? "ქართული" : "English";

  const pendingBadge = pending > 0 && <Badge count={pending} label={t.nav.waiting} />;
  const unreadBadge = unread > 0 && <Badge count={unread} label={t.chat.unread} />;
  const menuItem = "flex min-h-11 w-full items-center rounded-md px-3 font-semibold hover:bg-tint";

  return (
    <>
      <header className="shell border-b-2 border-gold bg-brand text-white">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3 focus:text-ink">
          {t.nav.skip}
        </a>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 px-4 sm:gap-x-6 pt-2 max-sm:pb-2 lg:pb-2">
          <Link href="/" className="flex items-center gap-2 py-1.5 font-serif text-[1.375rem] font-bold sm:gap-2.5 sm:text-2xl">
            <Logo />
            TutorBridge
          </Link>

          {user ? (
            <div className="ml-auto sm:hidden">
              <PhoneMenu label={t.nav.menu}>
                {canChat && (
                  <>
                    <Link href="/teachers" className={menuItem}>{t.nav.teachers}</Link>
                    <Link href="/profile" className={menuItem}>{t.nav.profile}</Link>
                  </>
                )}
                <form action={setLocale}>
                  <button name="locale" value={other} lang={other} className={`${menuItem} gap-3`}><Flag locale={other} />{otherName}</button>
                </form>
                <form action={logout}>
                  <button className={menuItem}>{t.nav.logout}</button>
                </form>
              </PhoneMenu>
            </div>
          ) : (
            <Link href="/signup" className="btn btn-gold ml-auto sm:hidden">{t.nav.signup}</Link>
          )}

          <nav
            aria-label={t.nav.main}
            className={`order-last w-full flex-wrap gap-x-5 lg:order-none lg:w-auto ${user ? "hidden sm:flex" : "flex max-sm:gap-x-3"}`}
          >
            <NavLink href="/classes">{t.nav.classes}</NavLink>
            <NavLink href="/teachers">{t.nav.teachers}</NavLink>
            {user ? (
              <>
                <NavLink href="/dashboard"><span className="mr-1.5">{t.nav.dashboard}</span>{pendingBadge}</NavLink>
                {canChat && (
                  <>
                    <NavLink href="/timetable">{t.nav.timetable}</NavLink>
                    <NavLink href="/messages"><span className="mr-1.5">{t.nav.messages}</span>{unreadBadge}</NavLink>
                  </>
                )}
                <NavLink href="/profile">{t.nav.profile}</NavLink>
              </>
            ) : (
              <>
                <span className="flex sm:hidden"><NavLink href="/login">{t.nav.login}</NavLink></span>
                <form action={setLocale} className="ml-auto sm:hidden">
                  <button name="locale" value={other} aria-label={otherName} title={otherName} className="flex h-11 items-center">
                    <Flag locale={other} />
                  </button>
                </form>
              </>
            )}
          </nav>

          <div className="ml-auto flex items-center gap-4 text-sm font-semibold max-sm:hidden">
            <form action={setLocale}>
              <button name="locale" value={other} aria-label={otherName} title={otherName} className="flex size-11 items-center justify-center">
                <Flag locale={other} />
              </button>
            </form>
            {user ? (
              <form action={logout}>
                <button className="py-2 text-on-brand hover:text-white">{t.nav.logout}</button>
              </form>
            ) : (
              <>
                <Link href="/login" className="py-2 hover:text-on-brand">{t.nav.login}</Link>
                <Link href="/signup" className="btn btn-gold">{t.nav.signup}</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {user && (
        <nav
          aria-label={t.nav.main}
          className="tab-bar shell fixed inset-x-0 bottom-0 z-20 flex h-16 border-t-2 border-gold bg-brand px-1 sm:hidden"
        >
          <TabLink href="/dashboard" icon={<HomeIcon />} badge={pendingBadge}>{t.nav.dashboard}</TabLink>
          {canChat ? (
            <>
              <TabLink href="/timetable" icon={<CalendarIcon />}>{t.nav.timetable}</TabLink>
              <TabLink href="/messages" icon={<ChatIcon />} badge={unreadBadge}>{t.nav.messagesShort}</TabLink>
              <TabLink href="/classes" icon={<ClassesIcon />}>{t.nav.classes}</TabLink>
            </>
          ) : (
            <>
              <TabLink href="/teachers" icon={<TeacherIcon />}>{t.nav.teachers}</TabLink>
              <TabLink href="/classes" icon={<ClassesIcon />}>{t.nav.classes}</TabLink>
              <TabLink href="/profile" icon={<ProfileIcon />}>{t.nav.profile}</TabLink>
            </>
          )}
        </nav>
      )}
    </>
  );
}
