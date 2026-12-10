import mongoose, { Connection } from "mongoose";
import { envConfig } from ".";
import dotenv from "dotenv";

dotenv.config();

const dbConnections = new Map<string, Connection>();

export const mongodbConnection = async (): Promise<void> => {
  console.log("⏳ Connecting MongoDB Cluster...");
  try {
    await mongoose.connect(envConfig.database.mongodb_url, {
      ssl: true,
      retryWrites: true,
      serverSelectionTimeoutMS: 10000,
    });

    console.log("✅ MongoDB Cluster Connected Successfully!");
  } catch (error: any) {
    console.error(`Failed to connect to MongoDB. Error: ${error?.message}`);
  }
};

export const getAppDb = (appName: string): Connection => {
  const normalizedName = appName.replace(/-/g, "_");

  if (!dbConnections.has(normalizedName)) {
    const db = mongoose.connection.useDb(normalizedName, {
      useCache: true,
    });
    dbConnections.set(normalizedName, db);
  }

  return dbConnections.get(normalizedName)!;
};

export default mongodbConnection;
