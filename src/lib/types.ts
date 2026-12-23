export type Role = "teacher" | "student" | "business";

type BaseUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** Accounts have a password or a Google id, depending on how they signed up. */
  passwordHash?: string;
  googleId?: string;
  createdAt: string;
};

export const SUBJECTS = [
  "math", "physics", "chemistry", "biology", "english", "georgian", "history", "programming",
] as const;
export type Subject = (typeof SUBJECTS)[number];

export const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export const MODES = ["online", "inPerson"] as const;
export type Mode = (typeof MODES)[number];

export type Teacher = BaseUser & {
  role: "teacher";
  subject: Subject;
  city: string;
  experienceYears: number;
  bio: string;
};
export type Student = BaseUser & { role: "student"; grade: number };
export type Business = BaseUser & { role: "business"; industry: string };
export type User = Teacher | Student | Business;

/** date is YYYY-MM-DD and time is HH:MM, both in Georgian local time. */
export type Lesson = { date: string; time: string };

export type Class = {
  id: string;
  teacherId: string;
  title: string;
  description: string;
  grade: number;
  topics: string[];
  goal: string;
  durationMinutes: number;
  capacity: number;
  /** Lari per month, or null when the class is free. */
  price: number | null;
  mode: Mode;
  location: string;
  lessons: Lesson[];
  createdAt: string;
};
export type ClassInput = Omit<Class, "id" | "teacherId" | "createdAt">;

export type ApplicationStatus = "pending" | "approved" | "rejected" | "removed";
export type Application = {
  id: string;
  classId: string;
  studentId: string;
  message: string;
  grade: number;
  phone: string;
  status: ApplicationStatus;
  createdAt: string;
};

export type SponsorshipStatus = "pending" | "accepted" | "declined";
export type Sponsorship = {
  id: string;
  businessId: string;
  teacherId: string;
  message: string;
  status: SponsorshipStatus;
  createdAt: string;
};

export type Message = {
  id: string;
  teacherId: string;
  studentId: string;
  senderId: string;
  text: string;
  read: boolean;
  createdAt: string;
};

export type Database = {
  users: User[];
  classes: Class[];
  applications: Application[];
  sponsorships: Sponsorship[];
  messages: Message[];
};
