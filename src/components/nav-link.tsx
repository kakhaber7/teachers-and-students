"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { MenuIcon } from "@/components/icons";

function useIsCurrent(href: string) {
  const pathname = usePathname();
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={useIsCurrent(href) ? "page" : undefined}
      className="flex items-center border-b-2 border-transparent py-2 text-base font-semibold whitespace-nowrap max-sm:text-[15px] text-on-brand hover:text-white aria-[current=page]:border-gold aria-[current=page]:text-white"
    >
      {children}
    </Link>
  );
}

/** One item of the bar at the bottom of the screen on phones. */
export function TabLink({ href, icon, badge, children }: {
  href: string;
  icon: React.ReactNode;
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={useIsCurrent(href) ? "page" : undefined}
      className="flex min-w-0 flex-auto flex-col items-center justify-center gap-0.5 text-on-brand aria-[current=page]:text-white aria-[current=page]:[&_svg]:text-gold"
    >
      <span className="relative">
        {icon}
        {badge && <span className="absolute -top-1.5 left-3.5">{badge}</span>}
      </span>
      <span className="max-w-full truncate px-0.5 text-[11px] font-semibold">{children}</span>
    </Link>
  );
}

/** Phone menu. `popover` gives closing with Escape and by tapping outside. */
export function PhoneMenu({ label, children }: { label: string; children: React.ReactNode }) {
  const menu = useRef<HTMLDivElement>(null);
  return (
    <>
      <button
        type="button"
        popoverTarget="phone-menu"
        className="flex min-h-11 items-center gap-2 text-sm font-semibold"
      >
        <MenuIcon />
        {label}
      </button>
      <div
        ref={menu}
        id="phone-menu"
        popover="auto"
        className="fixed inset-auto top-15 right-4 m-0 min-w-52 rounded-lg border border-line bg-white p-2 text-base text-ink shadow-lg shadow-ink/10"
        onClick={(event) => {
          if ((event.target as Element).closest("a, button")) menu.current?.hidePopover();
        }}
      >
        {children}
      </div>
    </>
  );
}
