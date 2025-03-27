import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@shared/schema";

// Check for DATABASE_URL environment variable
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

// Create Postgres.js client
const client = postgres(process.env.DATABASE_URL);

// Create Drizzle client
export const db = drizzle(client, { schema });

// Export everything from schema to use in database queries
export * from "@shared/schema";