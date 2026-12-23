import "server-only";
import { z } from "zod";
import { compareLessons, isValidDate } from "@/lib/dates";
import { getI18n } from "@/lib/i18n";
import type { Dict } from "@/lib/i18n/en";
import { MODES, SUBJECTS } from "@/lib/types";

export type FormState = {
  error?: string;
  ok?: string;
  /** Error text by field name. */
  fields?: Record<string, string>;
};
export type FormAction = (state: FormState, data: FormData) => Promise<FormState>;

type ErrorKey = keyof Dict["errors"];

/** Pass `field` when the problem belongs to one field, so it is shown there. */
export async function fail(key: ErrorKey, field?: string): Promise<FormState> {
  const { errors } = (await getI18n()).t;
  return field ? { error: errors.check, fields: { [field]: errors[key] } } : { error: errors[key] };
}

// Every message below is a key of `errors` in the dictionaries.
const text = (min: number, max: number, key: ErrorKey) => z.string(key).trim().min(min, key).max(max, key);
const int = (min: number, max: number, key: ErrorKey) =>
  z.string(key).trim().regex(/^\d+$/, key).transform(Number).pipe(z.number().min(min, key).max(max, key));

const name = text(2, 80, "name");
const phone = z.string("phone").trim().regex(/^\+?[\d\s()-]{6,20}$/, "phone");
const grade = int(1, 12, "grade");
const email = z.string("email").trim().toLowerCase().pipe(z.email("email"));

const teacherFields = {
  name,
  phone,
  subject: z.enum(SUBJECTS),
  city: text(2, 60, "city"),
  experienceYears: int(0, 70, "experience"),
  bio: text(10, 1000, "bio"),
};
const studentFields = { name, phone, grade };
const businessFields = { name, phone, industry: text(2, 60, "industry") };

export const profileSchemas = {
  teacher: z.object(teacherFields),
  student: z.object(studentFields),
  business: z.object(businessFields),
};

const credentials = { email, password: z.string("password").min(8, "password").max(72, "password") };
/** Google already supplies the email, and there is no password. */
export const googleSignupSchema = z.discriminatedUnion("role", [
  z.object({ role: z.literal("teacher"), ...teacherFields }),
  z.object({ role: z.literal("student"), ...studentFields }),
  z.object({ role: z.literal("business"), ...businessFields }),
]);
export const signupSchema = googleSignupSchema.and(z.object(credentials));
export const loginSchema = z.object({ email, password: z.string("password").min(1, "password") });

export const applicationSchema = z.object({
  classId: z.string(),
  message: text(5, 1000, "message"),
  grade,
  phone,
});
export const sponsorshipSchema = z.object({ teacherId: z.string(), message: text(5, 1000, "message") });

const lessonsSchema = z
  .array(
    z.object({
      date: z.string().refine(isValidDate),
      time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    }),
  )
  .min(1)
  .max(200);

export const classSchema = z
  .object({
    title: text(3, 100, "title"),
    description: text(10, 2000, "description"),
    grade,
    topics: z
      .string("topics")
      .transform((value) => value.split("\n").map((line) => line.trim()).filter(Boolean))
      .pipe(z.array(z.string().max(120, "topics")).min(1, "topics").max(30, "topics")),
    goal: text(5, 300, "goal"),
    durationMinutes: int(15, 300, "duration"),
    capacity: int(1, 50, "capacity"),
    price: z.union([z.literal("").transform(() => null), int(1, 10000, "price")], "price"),
    mode: z.enum(MODES),
    location: z.string("location").trim().max(120, "location"),
    lessons: z.string("lessons").transform((value, ctx) => {
      try {
        return lessonsSchema.parse(JSON.parse(value)).sort(compareLessons);
      } catch {
        ctx.addIssue("lessons");
        return z.NEVER;
      }
    }),
  })
  .refine((c) => c.mode === "online" || c.location.length >= 2, {
    error: "location",
    path: ["location"],
    // Check this even when other fields are wrong, so all errors are reported together.
    when: ({ value }) => typeof (value as { location?: unknown }).location === "string",
  })
  .transform((c) => ({ ...c, location: c.mode === "online" ? "" : c.location }));

/** Validates form data, returning either the values or one error per field in the user's language. */
export async function parseForm<S extends z.ZodType>(
  schema: S,
  data: FormData,
): Promise<{ values: z.output<S>; failure?: undefined } | { values?: undefined; failure: FormState }> {
  const result = schema.safeParse(Object.fromEntries(data));
  if (result.success) return { values: result.data };
  const { errors } = (await getI18n()).t;
  const fields: Record<string, string> = {};
  for (const { path, message } of result.error.issues) {
    fields[String(path[0])] ??= message in errors ? errors[message as ErrorKey] : errors.generic;
  }
  return { failure: { error: errors.check, fields } };
}
