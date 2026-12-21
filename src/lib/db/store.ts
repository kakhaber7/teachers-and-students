import "server-only";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import seed from "@data/data.json";
import type { Database } from "@/lib/types";

/**
 * Temporary mock storage. data/data.json is the read-only starting point and
 * changes go to a separate runtime file:
 *   - locally: .data/db.json, which survives restarts
 *   - on Vercel or Netlify: the temp folder, which is NOT shared or permanent
 *
 * Reads and writes are synchronous on purpose: a whole `mutate` call runs
 * without interruption, so checks such as "is the class full?" cannot race.
 */
// Serverless hosts only allow writing to the temp folder. Netlify functions run on AWS Lambda.
const dir = process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
  ? path.join(os.tmpdir(), "tutorbridge")
  : path.join(/*turbopackIgnore: true*/ process.cwd(), ".data");
const file = path.join(dir, "db.json");

const { users, classes, applications, sponsorships, messages } = seed as unknown as Database;
const seedData: Database = { users, classes, applications, sponsorships, messages };
// Editing data.json changes this value, which restarts the runtime file from it.
const seedHash = createHash("sha1").update(JSON.stringify(seedData)).digest("hex");

export function read(): Database {
  try {
    const saved = JSON.parse(fs.readFileSync(file, "utf8"));
    if (saved.seedHash === seedHash) return saved.data;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return structuredClone(seedData);
}

export function mutate<T>(change: (db: Database) => T): T {
  const data = read();
  const result = change(data);
  fs.mkdirSync(dir, { recursive: true });
  // Write then rename, so another process never reads a half-written file.
  const temp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temp, JSON.stringify({ seedHash, data }));
  fs.renameSync(temp, file);
  return result;
}
