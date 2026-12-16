import type { Metadata } from "next";
import { Noto_Sans_Georgian } from "next/font/google";
import { Header } from "@/components/header";
import { getI18n } from "@/lib/i18n";
import "./globals.css";

// One family that covers both Latin and Georgian, so the two languages look alike.
const noto = Noto_Sans_Georgian({ subsets: ["latin", "georgian"], variable: "--font-noto" });

export const metadata: Metadata = {
  title: { default: "TutorBridge", template: "%s | TutorBridge" },
  description: "Find a teacher, join a class and follow your timetable.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale } = await getI18n();
  return (
    <html lang={locale} className={noto.variable}>
      <body className="font-sans">
        <Header />
        <main id="main" className="mx-auto max-w-6xl px-4 pt-8 pb-[calc(var(--tab-bar)+6rem)]">{children}</main>
      </body>
    </html>
  );
}
