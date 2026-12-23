import "server-only";
import { randomUUID } from "node:crypto";
import { MongoServerError, type ClientSession } from "mongodb";
import { isPast } from "@/lib/dates";
import type {
  Application, Business, Class, ClassInput, Message, Mode, Role, Sponsorship, Student, Subject,
  Teacher, User,
} from "@/lib/types";
import { getDb, type Doc } from "./client";

/** Data access backed by MongoDB. */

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

// Helpers

const newRecord = () => ({ _id: randomUUID() as string, createdAt: new Date().toISOString() });

/** `$eq` matters: an id sent by a browser could be an object such as { $ne: null }. */
const byId = (id: string) => ({ _id: { $eq: id } });

const fromDoc = <T>({ _id, ...rest }: { _id: string }) => ({ id: _id, ...rest }) as T;

const unique = (values: string[]) => [...new Set(values)];

/** Case-insensitive "contains", treating the search text literally. */
const contains = (text: string) => ({ $regex: text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" });

/** Runs an insert, returning false when a unique index says the record already exists. */
async function insertUnique(insert: Promise<unknown>): Promise<boolean> {
  try {
    await insert;
    return true;
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) return false;
    throw error;
  }
}

async function usersById<R extends Role>(role: R, ids: string[]) {
  const { users } = await getDb();
  const docs = await users.find({ _id: { $in: unique(ids) }, role }).toArray();
  return new Map(docs.map((doc) => [doc._id, fromDoc<Extract<User, { role: R }>>(doc)]));
}

async function sponsorsByTeacher(teacherIds: string[]) {
  const { sponsorships } = await getDb();
  const accepted = await sponsorships
    .find({ teacherId: { $in: unique(teacherIds) }, status: "accepted" })
    .sort({ createdAt: 1 })
    .toArray();
  const businesses = await usersById("business", accepted.map((s) => s.businessId));
  const result = new Map<string, SponsorBadge[]>();
  for (const { teacherId, businessId } of accepted) {
    const business = businesses.get(businessId);
    if (!business) continue;
    result.set(teacherId, [...(result.get(teacherId) ?? []), { id: business.id, name: business.name }]);
  }
  return result;
}

async function toClassViews(classes: Class[]): Promise<ClassView[]> {
  if (classes.length === 0) return [];
  const { applications } = await getDb();
  const teacherIds = classes.map((c) => c.teacherId);
  const [teachers, sponsors, counts] = await Promise.all([
    usersById("teacher", teacherIds),
    sponsorsByTeacher(teacherIds),
    applications
      .aggregate<{ _id: string; active: number }>([
        { $match: { classId: { $in: classes.map((c) => c.id) }, status: "approved" } },
        { $group: { _id: "$classId", active: { $sum: 1 } } },
      ])
      .toArray(),
  ]);
  const activeByClass = new Map(counts.map((c) => [c._id, c.active]));
  return classes.flatMap((cls) => {
    const teacher = teachers.get(cls.teacherId);
    if (!teacher) return [];
    const active = activeByClass.get(cls.id) ?? 0;
    return [{
      cls,
      teacher,
      sponsors: sponsors.get(teacher.id) ?? [],
      active,
      isFull: active >= cls.capacity,
      isEnded: cls.lessons.every(isPast),
    }];
  });
}

async function findClasses(filter: object): Promise<Class[]> {
  const { classes } = await getDb();
  const docs = await classes
    .find(filter, { projection: { revision: 0 } })
    .sort({ createdAt: 1, _id: 1 })
    .toArray();
  return docs.map((doc) => fromDoc<Class>(doc));
}

async function toTeacherViews(teachers: Teacher[]): Promise<TeacherView[]> {
  const { classes } = await getDb();
  const ids = teachers.map((t) => t.id);
  const [sponsors, counts] = await Promise.all([
    sponsorsByTeacher(ids),
    classes
      .aggregate<{ _id: string; count: number }>([
        { $match: { teacherId: { $in: ids } } },
        { $group: { _id: "$teacherId", count: { $sum: 1 } } },
      ])
      .toArray(),
  ]);
  const countByTeacher = new Map(counts.map((c) => [c._id, c.count]));
  return teachers.map((teacher) => ({
    teacher,
    sponsors: sponsors.get(teacher.id) ?? [],
    classCount: countByTeacher.get(teacher.id) ?? 0,
  }));
}

// Users

export async function getUserById(id: string): Promise<User | null> {
  const { users } = await getDb();
  const doc = await users.findOne(byId(id));
  return doc && fromDoc<User>(doc);
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const { users } = await getDb();
  const doc = await users.findOne({ email: { $eq: email } });
  return doc && fromDoc<User>(doc);
}

export async function getUserByGoogleId(googleId: string): Promise<User | null> {
  const { users } = await getDb();
  const doc = await users.findOne({ googleId: { $eq: googleId } });
  return doc && fromDoc<User>(doc);
}

type NewUser<T> = T extends User ? Omit<T, "id" | "createdAt"> : never;

/** Returns null when the email is already registered. */
export async function createUser(input: NewUser<User>): Promise<User | null> {
  const { users } = await getDb();
  const doc = { ...input, ...newRecord() } as Doc<User>;
  return (await insertUnique(users.insertOne(doc))) ? fromDoc<User>(doc) : null;
}

export async function updateUser(id: string, changes: Partial<User>): Promise<void> {
  const { users } = await getDb();
  await users.updateOne(byId(id), { $set: changes });
}

// Teachers and classes

export async function listTeachers(
  filter: { q?: string; subject?: Subject } = {},
): Promise<TeacherView[]> {
  const { users } = await getDb();
  const docs = await users
    .find({
      role: "teacher",
      ...(filter.subject && { subject: filter.subject }),
      ...(filter.q && { name: contains(filter.q) }),
    })
    .sort({ createdAt: 1, _id: 1 })
    .toArray();
  return toTeacherViews(docs.map((doc) => fromDoc<Teacher>(doc)));
}

export async function getTeacher(id: string): Promise<TeacherView | null> {
  const teacher = (await usersById("teacher", [id])).get(id);
  return teacher ? (await toTeacherViews([teacher]))[0] : null;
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
  const { users } = await getDb();
  // Subject and teacher name live on the teacher, so find the matching teachers first.
  const teacherIds = (match: object) => users.distinct("_id", { role: "teacher", ...match });
  const conditions: object[] = [];
  if (filter.teacherId) conditions.push({ teacherId: filter.teacherId });
  if (filter.grade) conditions.push({ grade: filter.grade });
  if (filter.mode) conditions.push({ mode: filter.mode });
  if (filter.subject) {
    conditions.push({ teacherId: { $in: await teacherIds({ subject: filter.subject }) } });
  }
  if (filter.q) {
    const match = contains(filter.q);
    conditions.push({
      $or: [{ title: match }, { topics: match }, { teacherId: { $in: await teacherIds({ name: match }) } }],
    });
  }
  const views = await toClassViews(await findClasses(conditions.length ? { $and: conditions } : {}));
  return filter.available ? views.filter((view) => !view.isFull && !view.isEnded) : views;
}

export async function getClass(id: string): Promise<ClassView | null> {
  return (await toClassViews(await findClasses(byId(id))))[0] ?? null;
}

export async function createClass(teacherId: string, input: ClassInput): Promise<Class> {
  const { classes } = await getDb();
  const doc = { ...input, teacherId, ...newRecord() };
  await classes.insertOne(doc);
  return fromDoc<Class>(doc);
}

/**
 * Runs `change` with the class locked and its number of active students known.
 * Every change that could push a class over capacity goes through here: they all
 * write to the class first, so MongoDB runs them one after another.
 */
async function withLockedClass(
  teacherId: string,
  classId: string,
  change: (capacity: number, active: number, session: ClientSession) => Promise<Result>,
): Promise<Result> {
  const { client, classes, applications } = await getDb();
  return client.withSession((session) =>
    session.withTransaction(async () => {
      const cls = await classes.findOneAndUpdate(
        { ...byId(classId), teacherId },
        { $inc: { revision: 1 } },
        { session },
      );
      if (!cls) return { error: "notAllowed" };
      const active = await applications.countDocuments(
        { classId: cls._id, status: "approved" },
        { session },
      );
      return change(cls.capacity, active, session);
    }),
  );
}

export async function updateClass(
  teacherId: string,
  classId: string,
  input: ClassInput,
): Promise<Result> {
  const { classes } = await getDb();
  return withLockedClass(teacherId, classId, async (_, active, session) => {
    if (input.capacity < active) return { error: "capacityBelowActive" };
    await classes.updateOne(byId(classId), { $set: input }, { session });
    return {};
  });
}

// Applications

export type ApplicationView = { application: Application; student: Student; view: ClassView };

async function applicationViews(filter: object): Promise<ApplicationView[]> {
  const { applications } = await getDb();
  const docs = await applications.find(filter).sort({ createdAt: -1 }).toArray();
  const [students, views] = await Promise.all([
    usersById("student", docs.map((a) => a.studentId)),
    findClasses({ _id: { $in: unique(docs.map((a) => a.classId)) } }).then(toClassViews),
  ]);
  const viewById = new Map(views.map((view) => [view.cls.id, view]));
  return docs.flatMap((doc) => {
    const student = students.get(doc.studentId);
    const view = viewById.get(doc.classId);
    return student && view ? [{ application: fromDoc<Application>(doc), student, view }] : [];
  });
}

export async function listApplicationsForTeacher(teacherId: string) {
  const { classes } = await getDb();
  return applicationViews({ classId: { $in: await classes.distinct("_id", { teacherId }) } });
}

export async function countPendingApplications(teacherId: string): Promise<number> {
  const { classes, applications } = await getDb();
  const classIds = await classes.distinct("_id", { teacherId });
  return applications.countDocuments({ classId: { $in: classIds }, status: "pending" });
}

export async function listApplicationsForStudent(studentId: string) {
  return applicationViews({ studentId });
}

/** The student's most recent application to this class. */
export async function getApplication(studentId: string, classId: string): Promise<Application | null> {
  const { applications } = await getDb();
  const doc = await applications.findOne({ studentId, classId }, { sort: { createdAt: -1 } });
  return doc && fromDoc<Application>(doc);
}

export async function createApplication(
  input: Pick<Application, "classId" | "studentId" | "message" | "grade" | "phone">,
): Promise<Result> {
  const view = await getClass(input.classId);
  if (!view) return { error: "notAllowed" };
  if (view.isEnded) return { error: "ended" };
  if (view.isFull) return { error: "full" };
  const { applications } = await getDb();
  const added = await insertUnique(
    applications.insertOne({ ...input, status: "pending", ...newRecord() }),
  );
  return added ? {} : { error: "already" };
}

/** Approve or reject a pending application, or remove an approved student. */
export async function setApplicationStatus(
  teacherId: string,
  applicationId: string,
  status: "approved" | "rejected" | "removed",
): Promise<Result> {
  const { applications } = await getDb();
  const application = await applications.findOne(byId(applicationId));
  if (!application) return { error: "notAllowed" };
  return withLockedClass(teacherId, application.classId, async (capacity, active, session) => {
    if (status === "approved" && active >= capacity) return { error: "full" };
    const { matchedCount } = await applications.updateOne(
      { ...byId(applicationId), status: status === "removed" ? "approved" : "pending" },
      { $set: { status } },
      { session },
    );
    return matchedCount ? {} : { error: "notAllowed" };
  });
}

// Sponsorships

export type SponsorshipView = { sponsorship: Sponsorship; business: Business; teacher: Teacher };

async function sponsorshipViews(filter: object): Promise<SponsorshipView[]> {
  const { sponsorships } = await getDb();
  const docs = await sponsorships.find(filter).sort({ createdAt: -1 }).toArray();
  const [businesses, teachers] = await Promise.all([
    usersById("business", docs.map((s) => s.businessId)),
    usersById("teacher", docs.map((s) => s.teacherId)),
  ]);
  return docs.flatMap((doc) => {
    const business = businesses.get(doc.businessId);
    const teacher = teachers.get(doc.teacherId);
    return business && teacher ? [{ sponsorship: fromDoc<Sponsorship>(doc), business, teacher }] : [];
  });
}

export async function listSponsorshipsForTeacher(teacherId: string) {
  return sponsorshipViews({ teacherId });
}

export async function listSponsorshipsForBusiness(businessId: string) {
  return sponsorshipViews({ businessId });
}

export async function createSponsorship(
  input: Pick<Sponsorship, "businessId" | "teacherId" | "message">,
): Promise<Result> {
  if (!(await usersById("teacher", [input.teacherId])).size) return { error: "notAllowed" };
  const { sponsorships } = await getDb();
  const added = await insertUnique(
    sponsorships.insertOne({ ...input, status: "pending", ...newRecord() }),
  );
  return added ? {} : { error: "already" };
}

export async function decideSponsorship(
  teacherId: string,
  sponsorshipId: string,
  status: "accepted" | "declined",
): Promise<Result> {
  const { sponsorships } = await getDb();
  const { matchedCount } = await sponsorships.updateOne(
    { ...byId(sponsorshipId), teacherId, status: "pending" },
    { $set: { status } },
  );
  return matchedCount ? {} : { error: "notAllowed" };
}

// Chat. A pair can talk while the student is approved in at least one of the teacher's classes.

type Pair = { teacherId: string; studentId: string };

const pairOf = (user: User, otherId: string): Pair =>
  user.role === "teacher"
    ? { teacherId: user.id, studentId: otherId }
    : { teacherId: otherId, studentId: user.id };

async function isConnected({ teacherId, studentId }: Pair): Promise<boolean> {
  const { classes, applications } = await getDb();
  const classIds = await classes.distinct("_id", { teacherId });
  const match = { studentId, status: "approved" as const, classId: { $in: classIds } };
  return (await applications.findOne(match)) !== null;
}

async function partnerIds(user: User): Promise<string[]> {
  const { classes, applications } = await getDb();
  if (user.role === "teacher") {
    const classIds = await classes.distinct("_id", { teacherId: user.id });
    return applications.distinct("studentId", { classId: { $in: classIds }, status: "approved" });
  }
  const classIds = await applications.distinct("classId", { studentId: user.id, status: "approved" });
  return classes.distinct("teacherId", { _id: { $in: classIds } });
}

export type Conversation = { partner: User; last: Message | null; unread: number };

export async function listConversations(user: User): Promise<Conversation[]> {
  const { messages, users } = await getDb();
  const [mine, theirs] =
    user.role === "teacher" ? ["teacherId", "studentId"] : ["studentId", "teacherId"];
  const ids = await partnerIds(user);
  const [partners, threads] = await Promise.all([
    users.find({ _id: { $in: ids } }).toArray(),
    messages
      .aggregate<{ _id: string; last: Doc<Message>; unread: number }>([
        { $match: { [mine]: user.id, [theirs]: { $in: ids } } },
        { $sort: { createdAt: 1 } },
        {
          $group: {
            _id: `$${theirs}`,
            last: { $last: "$$ROOT" },
            unread: {
              $sum: { $cond: [{ $and: [{ $not: "$read" }, { $ne: ["$senderId", user.id] }] }, 1, 0] },
            },
          },
        },
      ])
      .toArray(),
  ]);
  const threadByPartner = new Map(threads.map((thread) => [thread._id, thread]));
  return partners
    .map((doc) => {
      const thread = threadByPartner.get(doc._id);
      return {
        partner: fromDoc<User>(doc),
        last: thread ? fromDoc<Message>(thread.last) : null,
        unread: thread?.unread ?? 0,
      };
    })
    .sort((a, b) => (b.last?.createdAt ?? "").localeCompare(a.last?.createdAt ?? ""));
}

/** Returns the thread and marks it as read, or null when the two are not connected. */
export async function openThread(user: User, partnerId: string): Promise<Message[] | null> {
  const pair = pairOf(user, partnerId);
  if (!(await isConnected(pair))) return null;
  const { messages } = await getDb();
  const thread = await messages.find(pair).sort({ createdAt: 1 }).toArray();
  const unread = thread.filter((m) => !m.read && m.senderId !== user.id).map((m) => m._id);
  if (unread.length > 0) await messages.updateMany({ _id: { $in: unread } }, { $set: { read: true } });
  return thread.map((doc) => fromDoc<Message>(doc));
}

export async function sendMessage(user: User, partnerId: string, text: string): Promise<boolean> {
  const pair = pairOf(user, partnerId);
  if (!(await isConnected(pair))) return false;
  const { messages } = await getDb();
  await messages.insertOne({ ...pair, senderId: user.id, text, read: false, ...newRecord() });
  return true;
}
