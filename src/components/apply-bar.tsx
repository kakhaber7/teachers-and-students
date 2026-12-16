"use client";

import { useEffect, useState } from "react";

/** Keeps the price and an Apply button in view on small screens until the form itself is visible. */
export function ApplyBar({ targetId, price, label }: { targetId: string; price: string; label: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      // Also hidden once the form has been scrolled past.
      setHidden(entry.isIntersecting || entry.boundingClientRect.top < 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [targetId]);

  if (hidden) return null;
  return (
    <div className="fixed inset-x-0 bottom-(--tab-bar) z-10 flex items-center justify-between gap-4 border-t border-line bg-white px-4 py-3 lg:hidden">
      <span className="font-semibold">{price}</span>
      <a href={`#${targetId}`} className="btn min-h-11 px-8">{label}</a>
    </div>
  );
}
