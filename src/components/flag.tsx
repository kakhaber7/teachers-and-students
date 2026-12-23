import type { Locale } from "@/lib/i18n";

/** The flag of the language to switch to. Decorative: the button around it carries the name. */
export function Flag({ locale }: { locale: Locale }) {
  return (
    <svg aria-hidden viewBox="0 0 45 30" className="h-5 w-7.5 shrink-0 rounded-[3px] ring-1 ring-white/40">
      {locale === "en" ? (
        // The 60x30 Union Flag, cropped at the sides to match the 3:2 Georgian one.
        <g transform="translate(-7.5)">
          <path fill="#012169" d="M0 0h60v30H0z" />
          <path stroke="#fff" strokeWidth="6" d="m0 0 60 30m0-30L0 30" />
          <path
            fill="#c8102e"
            d="m30 15 30 15v-2.24L34.47 15zM30 15 0 30h4.47L30 17.24zM30 15 0 0v2.24L25.53 15zM30 15 60 0h-4.47L30 12.76z"
          />
          <path stroke="#fff" strokeWidth="10" d="M30 0v30M0 15h60" />
          <path stroke="#c8102e" strokeWidth="6" d="M30 0v30M0 15h60" />
        </g>
      ) : (
        <>
          <path fill="#fff" d="M0 0h45v30H0z" />
          <path stroke="#da291c" strokeWidth="6" d="M22.5 0v30M0 15h45" />
          <path stroke="#da291c" strokeWidth="1.8" d="M9.75 3v6m-3-3h6m19.5-3v6m-3-3h6M9.75 21v6m-3-3h6m19.5-3v6m-3-3h6" />
        </>
      )}
    </svg>
  );
}
