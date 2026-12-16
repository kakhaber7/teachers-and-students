import "server-only";
import { randomUUID } from "node:crypto";
import { isPast } from "@/lib/dates";
import type {
  Application, Business, Class, ClassInput, Database, Message, Mode, Sponsorship, Student,
  Subject, Teacher, User,
} from "@/lib/types";
import { mutate, read } from "./store";

/** Data access backed by data/data.json. Has the same functions as mongo.ts. */

export type SponsorBadge = { id: string; name: string };
export type TeacherView = { teacher: Teacher; sponsors: SponsorBadge[]; classCount: number };
export type ClassView = {
  cls: Class;
  teacher: Teacher;
  sponsors: SponsorBadge[];
  active: number;
  isFull: boolean;
  isEnded: boolean;
};

/** Error values are keys of `errors` in the dictionaries. */
export type Result = { error?: "full" | "ended" | "already" | "notAllowed" | "capacityBelowActive" };

const newRecord = () => ({ id: randomUUID() as string, createdAt: new Date().toISOString() });
const newestFirst = (a: { createdAt: string }, b: { createdAt: string }) =>
  b.createdAt.localeCompare(a.createdAt);

function findUser<R extends User["role"]>(db: Database, id: string, role: R) {
  return db.users.find((u) => u.id === id && u.role === role) as Extract<User, { role: R }> | undefined;
}

function countActive(db: Database, classId: string) {
  return db.applications.filter((a) => a.classId === classId && a.status === "approved").length;
}

function sponsorsOf(db: Database, teacherId: string): SponsorBadge[] {
  return db.sponsorships
    .filter((s) => s.teacherId === teacherId && s.status === "accepted")
    .flatMap((s) => {
      const business = findUser(db, s.businessId, "business");
      return business ? [{ id: business.id, name: business.name }] : [];
    });
}

function toClassView(db: Database, cls: Class): ClassView {
  const active = countActive(db, cls.id);
  return {
    cls,
    teacher: findUser(db, cls.teacherId, "teacher")!,
    sponsors: sponsorsOf(db, cls.teacherId),
    active,
    isFull: active >= cls.capacity,
    isEnded: cls.lessons.every(isPast),
  };
}

function toTeacherView(db: Database, teacher: Teacher): TeacherView {
  return {
    teacher,
    sponsors: sponsorsOf(db, teacher.id),
    classCount: db.classes.filter((c) => c.teacherId === teacher.id).length,
  };
}

// Users

export async function getUserById(id: string): Promise<User | null> {
  return read().users.find((u) => u.id === id) ?? null;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  return read().users.find((u) => u.email === email) ?? null;
}

type NewUser<T> = T extends User ? Omit<T, "id" | "createdAt"> : never;

/** Returns null when the email is already registered. */
export async function createUser(input: NewUser<User>): Promise<User | null> {
  return mutate((db) => {
    if (db.users.some((u) => u.email === input.email)) return null;
    const user = { ...input, ...newRecord() } as User;
    db.users.push(user);
    return user;
  });
}

export async function updateUser(id: string, changes: Partial<User>): Promise<void> {
  mutate((db) => {
    const user = db.users.find((u) => u.id === id);
    if (user) Object.assign(user, changes);
  });
}

// Teachers and classes

export async function listTeachers(
  filter: { q?: string; subject?: Subject } = {},
): Promise<TeacherView[]> {
  const db = read();
  const q = filter.q?.toLowerCase();
  return db.users
    .filter((u) => u.role === "teacher")
    .filter((u) => !filter.subject || u.subject === filter.subject)
    .filter((u) => !q || u.name.toLowerCase().includes(q))
    .map((u) => toTeacherView(db, u));
}

export async function getTeacher(id: string): Promise<TeacherView | null> {
  const db = read();
  const teacher = findUser(db, id, "teacher");
  return teacher ? toTeacherView(db, teacher) : null;
}

export type ClassFilter = {
  q?: string;
  subject?: Subject;
  grade?: number;
  mode?: Mode;
  available?: boolean;
  teacherId?: string;
};

export async function listClasses(filter: ClassFilter = {}): Promise<ClassView[]> {
  const db = read();
  const q = filter.q?.toLowerCase();
  return db.classes
    .map((c) => toClassView(db, c))
    .filter(
      ({ cls, teacher, isFull, isEnded }) =>
        (!filter.teacherId || cls.teacherId === filter.teacherId) &&
        (!filter.subject || teacher.subject === filter.subject) &&
        (!filter.grade || cls.grade === filter.grade) &&
        (!filter.mode || cls.mode === filter.mode) &&
        (!filter.available || (!isFull && !isEnded)) &&
        (!q || [cls.title, teacher.name, ...cls.topics].some((s) => s.toLowerCase().includes(q))),
    );
}

export async function getClass(id: string): Promise<ClassView | null> {
  const db = read();
  const cls = db.classes.find((c) => c.id === id);
  return cls ? toClassView(db, cls) : null;
}

export async function createClass(teacherId: string, input: ClassInput): Promise<Class> {
  return mutate((db) => {
    const cls: Class = { ...input, teacherId, ...newRecord() };
    db.classes.push(cls);
    return cls;
  });
}

export async function updateClass(
  teacherId: string,
  classId: string,
  input: ClassInput,
): Promise<Result> {
  return mutate((db) => {
    const cls = db.classes.find((c) => c.id === classId && c.teacherId === teacherId);
    if (!cls) return { error: "notAllowed" };
    if (input.capacity < countActive(db, classId)) return { error: "capacityBelowActive" };
    Object.assign(cls, input);
    return {};
  });
}

// Applications

export type ApplicationView = { application: Application; student: Student; view: ClassView };

function applicationViews(
  db: Database,
  match: (application: Application, cls: Class) => boolean,
): ApplicationView[] {
  return db.applications
    .flatMap((application) => {
      const cls = db.classes.find((c) => c.id === application.classId);
      const student = findUser(db, application.studentId, "student");
      if (!cls || !student || !match(application, cls)) return [];
      return [{ application, student, view: toClassView(db, cls) }];
    })
    .sort((a, b) => newestFirst(a.application, b.application));
}

export async function listApplicationsForTeacher(teacherId: string) {
  return applicationViews(read(), (_, c) => c.teacherId === teacherId);
}

export async function countPendingApplications(teacherId: string): Promise<number> {
  const db = read();
  const classIds = new Set(db.classes.filter((c) => c.teacherId === teacherId).map((c) => c.id));
  return db.applications.filter((a) => a.status === "pending" && classIds.has(a.classId)).length;
}

export async function listApplicationsForStudent(studentId: string) {
  return applicationViews(read(), (a) => a.studentId === studentId);
}

/** The student's most recent application to this class. */
export async function getApplication(studentId: string, classId: string) {
  const views = applicationViews(read(), (a) => a.studentId === studentId && a.classId === classId);
  return views[0]?.application ?? null;
}

export async function createApplication(
  input: Pick<Application, "classId" | "studentId" | "message" | "grade" | "phone">,
): Promise<Result> {
  return mutate((db) => {
    const cls = db.classes.find((c) => c.id === input.classId);
    if (!cls) return { error: "notAllowed" };
    const view = toClassView(db, cls);
    if (view.isEnded) return { error: "ended" };
    if (view.isFull) return { error: "full" };
    const open = db.applications.some(
      (a) =>
        a.classId === input.classId &&
        a.studentId === input.studentId &&
        (a.status === "pending" || a.status === "approved"),
    );
    if (open) return { error: "already" };
    db.applications.push({ ...input, status: "pending", ...newRecord() });
    return {};
  });
}

/** Approve or reject a pending application, or remove an approved student. */
export async function setApplicationStatus(
  teacherId: string,
  applicationId: string,
  status: "approved" | "rejected" | "removed",
): Promise<Result> {
  return mutate((db) => {
    const application = db.applications.find((a) => a.id === applicationId);
    const cls = db.classes.find((c) => c.id === application?.classId && c.teacherId === teacherId);
    const expected = status === "removed" ? "approved" : "pending";
    if (!application || !cls || application.status !== expected) return { error: "notAllowed" };
    if (status === "approved" && countActive(db, cls.id) >= cls.capacity) return { error: "full" };
    application.status = status;
    return {};
  });
}

// Sponsorships

export type SponsorshipView = { sponsorship: Sponsorship; business: Business; teacher: Teacher };

function sponsorshipViews(db: Database, match: (s: Sponsorship) => boolean): SponsorshipView[] {
  return db.sponsorships
    .filter(match)
    .flatMap((sponsorship) => {
      const business = findUser(db, sponsorship.businessId, "business");
      const teacher = findUser(db, sponsorship.teacherId, "teacher");
      return business && teacher ? [{ sponsorship, business, teacher }] : [];
    })
    .sort((a, b) => newestFirst(a.sponsorship, b.sponsorship));
}

export async function listSponsorshipsForTeacher(teacherId: string) {
  return sponsorshipViews(read(), (s) => s.teacherId === teacherId);
}

export async function listSponsorshipsForBusiness(businessId: string) {
  return sponsorshipViews(read(), (s) => s.businessId === businessId);
}

export async function createSponsorship(
  input: Pick<Sponsorship, "businessId" | "teacherId" | "message">,
): Promise<Result> {
  return mutate((db) => {
    if (!findUser(db, input.teacherId, "teacher")) return { error: "notAllowed" };
    const open = db.sponsorships.some(
      (s) =>
        s.businessId === input.businessId &&
        s.teacherId === input.teacherId &&
        s.status !== "declined",
    );
    if (open) return { error: "already" };
    db.sponsorships.push({ ...input, status: "pending", ...newRecord() });
    return {};
  });
}

export async function decideSponsorship(
  teacherId: string,
  sponsorshipId: string,
  status: "accepted" | "declined",
): Promise<Result> {
  return mutate((db) => {
    const sponsorship = db.sponsorships.find(
      (s) => s.id === sponsorshipId && s.teacherId === teacherId,
    );
    if (sponsorship?.status !== "pending") return { error: "notAllowed" };
    sponsorship.status = status;
    return {};
  });
}

// Chat. A pair can talk while the student is approved in at least one of the teacher's classes.

type Pair = { teacherId: string; studentId: string };

function isConnected(db: Database, { teacherId, studentId }: Pair) {
  return db.applications.some(
    (a) =>
      a.studentId === studentId &&
      a.status === "approved" &&
      db.classes.some((c) => c.id === a.classId && c.teacherId === teacherId),
  );
}

const inPair = (pair: Pair) => (m: Message) =>
  m.teacherId === pair.teacherId && m.studentId === pair.studentId;

const pairOf = (user: User, otherId: string): Pair =>
  user.role === "teacher"
    ? { teacherId: user.id, studentId: otherId }
    : { teacherId: otherId, studentId: user.id };

export type Conversation = { partner: User; last: Message | null; unread: number };

export async function listConversations(user: User): Promise<Conversation[]> {
  const db = read();
  return db.users
    .filter((other) => isConnected(db, pairOf(user, other.id)))
    .map((partner) => {
      const thread = db.messages.filter(inPair(pairOf(user, partner.id)));
      return {
        partner,
        last: thread.at(-1) ?? null,
        unread: thread.filter((m) => !m.read && m.senderId !== user.id).length,
      };
    })
    .sort((a, b) => (b.last?.createdAt ?? "").localeCompare(a.last?.createdAt ?? ""));
}

/** Returns the thread and marks it as read, or null when the two are not connected. */
export async function openThread(user: User, partnerId: string): Promise<Message[] | null> {
  const pair = pairOf(user, partnerId);
  const db = read();
  if (!isConnected(db, pair)) return null;
  const thread = db.messages.filter(inPair(pair));
  const isUnread = (m: Message) => !m.read && m.senderId !== user.id;
  if (thread.some(isUnread)) {
    mutate((fresh) => {
      for (const m of fresh.messages.filter(inPair(pair)).filter(isUnread)) m.read = true;
    });
  }
  return thread;
}

export async function sendMessage(user: User, partnerId: string, text: string): Promise<boolean> {
  return mutate((db) => {
    const pair = pairOf(user, partnerId);
    if (!isConnected(db, pair)) return false;
    db.messages.push({ ...pair, senderId: user.id, text, read: false, ...newRecord() });
    return true;
  });
}
