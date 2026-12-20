import type { Metadata } from "next";
import { Noto_Sans_Georgian, Noto_Serif_Georgian } from "next/font/google";
import { Header } from "@/components/header";
import { getI18n } from "@/lib/i18n";
import "./globals.css";

// Families that cover both Latin and Georgian, so the two languages look alike.
const noto = Noto_Sans_Georgian({ subsets: ["latin", "georgian"], variable: "--font-noto" });
const notoSerif = Noto_Serif_Georgian({ subsets: ["latin", "georgian"], variable: "--font-noto-serif" });

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { default: "TutorBridge", template: "%s | TutorBridge" },
    description: (await getI18n()).t.home.intro,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale } = await getI18n();
  return (
    <html lang={locale} className={`${noto.variable} ${notoSerif.variable}`}>
      <body className="font-sans">
        <Header />
        <main id="main" className="mx-auto max-w-6xl px-4 pt-8 pb-[calc(var(--tab-bar)+6rem)] sm:pt-10">{children}</main>
      </body>
    </html>
  );
}
