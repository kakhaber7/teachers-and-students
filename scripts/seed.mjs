// Loads data/data.json into MongoDB.
//   npm run db:seed              only works on an empty database
//   npm run db:seed -- --reset   DELETES everything in the database first
import { readFileSync } from "node:fs";
import { MongoClient } from "mongodb";

const COLLECTIONS = ["users", "classes", "applications", "sponsorships", "messages"];

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("Set MONGODB_URI in .env.local first. See .env.example.");
  process.exit(1);
}

const data = JSON.parse(readFileSync(new URL("../data/data.json", import.meta.url), "utf8"));
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8_000 });

try {
  const db = client.db("tutorbridge"); // same name as in src/lib/db/client.ts
  if (process.argv.includes("--reset")) {
    for (const name of COLLECTIONS) await db.collection(name).deleteMany({});
  } else if (await db.collection("users").findOne()) {
    throw new Error("The database already has users, so nothing was changed. Add -- --reset to delete everything and start again.");
  }
  for (const name of COLLECTIONS) {
    const docs = data[name].map(({ id, ...rest }) => ({ _id: id, ...rest }));
    await db.collection(name).insertMany(docs);
    console.log(`${name}: ${docs.length}`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
