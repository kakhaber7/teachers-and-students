import "server-only";
import { cookies } from "next/headers";
import { en, type Dict } from "./en";
import { ka } from "./ka";

export type Locale = "en" | "ka";
export const LOCALE_COOKIE = "lang";

export async function getI18n(): Promise<{ t: Dict; locale: Locale }> {
  const locale = (await cookies()).get(LOCALE_COOKIE)?.value === "ka" ? "ka" : "en";
  return { t: locale === "ka" ? ka : en, locale };
}
