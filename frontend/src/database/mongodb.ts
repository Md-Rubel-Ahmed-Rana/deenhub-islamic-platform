import { Collection, Db, MongoClient } from "mongodb";

export const MUSOLLI_COLLECTION = "musolli" as const;
export const ATTENDANCE_COLLECTION = "attendance" as const;

export interface MusolliDocument {
  id: string;
  roomCode: string;
  name: string;
  fatherName: string;
  age: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AttendanceDocument {
  roomCode: string;
  date: string;
  musolliId: string;
  fajr?: "present" | "absent";
  esha?: "present" | "absent";
  createdAt: Date;
  updatedAt: Date;
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  var _mongoIndexesReady: Promise<void> | undefined;
}

let prodClientPromise: Promise<MongoClient> | undefined;

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Please add your MONGODB_URI to .env.local");
  }

  if (process.env.NODE_ENV === "development") {
    if (!global._mongoClientPromise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });
      global._mongoClientPromise = client.connect().catch((err) => {
        global._mongoClientPromise = undefined;
        throw err;
      });
    }
    return global._mongoClientPromise;
  }

  if (!prodClientPromise) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    prodClientPromise = client.connect().catch((err) => {
      prodClientPromise = undefined;
      throw err;
    });
  }
  return prodClientPromise;
}

export async function getDatabase(): Promise<Db> {
  const client = await getClientPromise();
  const db = client.db();

  if (!global._mongoIndexesReady) {
    global._mongoIndexesReady = ensureIndexes(db).catch((err) => {
      global._mongoIndexesReady = undefined;
      console.warn("MongoDB index creation warning:", err);
    });
  }
  await global._mongoIndexesReady;

  return db;
}

async function ensureIndexes(db: Db): Promise<void> {
  const musolliCol = db.collection<MusolliDocument>(MUSOLLI_COLLECTION);
  const attendanceCol = db.collection<AttendanceDocument>(ATTENDANCE_COLLECTION);

  await Promise.all([
    musolliCol.createIndex({ roomCode: 1, id: 1 }, { unique: true }),
    musolliCol.createIndex({ roomCode: 1, order: 1, createdAt: 1 }),
    attendanceCol.createIndex(
      { roomCode: 1, date: 1, musolliId: 1 },
      { unique: true },
    ),
    attendanceCol.createIndex({ roomCode: 1, date: 1 }),
  ]);
}

export async function getCollections(): Promise<{
  musolli: Collection<MusolliDocument>;
  attendance: Collection<AttendanceDocument>;
}> {
  const db = await getDatabase();
  return {
    musolli: db.collection<MusolliDocument>(MUSOLLI_COLLECTION),
    attendance: db.collection<AttendanceDocument>(ATTENDANCE_COLLECTION),
  };
}

export default getClientPromise;
