"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { CheckIcon } from "@/components/icons";

export type Notice = { text: string; href?: string; linkLabel?: string };

const NotifyContext = createContext<(notice: Notice) => void>(() => {});

export const useNotify = () => useContext(NotifyContext);

/**
 * Shows the result of an action whose own card disappears, such as approving
 * an application. The newest result replaces the one before it.
 */
export function Notices({ children }: { children: React.ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const box = useRef<HTMLDivElement>(null);

  // The button that was pressed is gone, so focus moves here and the text is read out.
  useEffect(() => {
    if (notice) box.current?.focus();
  }, [notice]);

  return (
    <NotifyContext value={setNotice}>
      {notice && (
        <div
          ref={box}
          tabIndex={-1}
          className="notice-in mt-6 flex items-start gap-3 rounded-lg bg-brand-soft p-4 text-brand-dark"
        >
          <CheckIcon />
          <p>
            <span className="font-semibold">{notice.text}</span>{" "}
            {notice.href && (
              <Link href={notice.href} className="font-semibold underline underline-offset-4">
                {notice.linkLabel}
              </Link>
            )}
          </p>
        </div>
      )}
      {children}
    </NotifyContext>
  );
}
