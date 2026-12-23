import "server-only";
import { MongoClient, type Collection } from "mongodb";
import type { Application, Class, Message, Sponsorship, User } from "@/lib/types";

const DB_NAME = "tutorbridge";

/** Records are stored with `id` as MongoDB's `_id`. */
export type Doc<T> = T extends { id: string } ? Omit<T, "id"> & { _id: string } : never;

export type Collections = {
  client: MongoClient;
  users: Collection<Doc<User>>;
  /** `revision` only exists so that two changes to one class conflict inside a transaction. */
  classes: Collection<Doc<Class> & { revision?: number }>;
  applications: Collection<Doc<Application>>;
  sponsorships: Collection<Doc<Sponsorship>>;
  messages: Collection<Doc<Message>>;
};

async function connect(): Promise<Collections> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Set MONGODB_URI in .env.local. See .env.example.");
  const client = await new MongoClient(uri, {
    maxPoolSize: 10,
    maxIdleTimeMS: 10_000, // lets idle Vercel instances give their connections back
    serverSelectionTimeoutMS: 8_000,
  }).connect();
  const db = client.db(DB_NAME);
  const collections: Collections = {
    client,
    users: db.collection("users"),
    classes: db.collection("classes"),
    applications: db.collection("applications"),
    sponsorships: db.collection("sponsorships"),
    messages: db.collection("messages"),
  };
  // Does nothing when the indexes already exist. The unique ones enforce rules, not only speed.
  await Promise.all([
    collections.users.createIndex({ email: 1 }, { unique: true }),
    collections.users.createIndex({ googleId: 1 }, { unique: true, sparse: true }),
    collections.users.createIndex({ role: 1, subject: 1 }),
    collections.classes.createIndex({ teacherId: 1 }),
    collections.applications.createIndex(
      { classId: 1, studentId: 1 },
      {
        name: "one_open_application",
        unique: true,
        partialFilterExpression: { status: { $in: ["pending", "approved"] } },
      },
    ),
    collections.applications.createIndex({ studentId: 1 }),
    collections.applications.createIndex({ classId: 1, status: 1 }),
    collections.sponsorships.createIndex(
      { businessId: 1, teacherId: 1 },
      {
        name: "one_open_sponsorship",
        unique: true,
        partialFilterExpression: { status: { $in: ["pending", "accepted"] } },
      },
    ),
    collections.sponsorships.createIndex({ teacherId: 1, status: 1 }),
    collections.messages.createIndex({ teacherId: 1, studentId: 1, createdAt: 1 }),
    collections.messages.createIndex({ studentId: 1 }),
  ]);
  return collections;
}

// Kept on globalThis so hot reloading in development does not open new connections.
const cache = globalThis as { tutorbridgeDb?: Promise<Collections> };

export function getDb(): Promise<Collections> {
  cache.tutorbridgeDb ??= connect().catch((error) => {
    cache.tutorbridgeDb = undefined; // try again on the next request
    throw error;
  });
  return cache.tutorbridgeDb;
}
