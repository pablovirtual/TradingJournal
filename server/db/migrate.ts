import { migrate } from "drizzle-orm/postgres-js/migrator";
import { db } from "./index";

// This script will apply all migrations to the database
async function main() {
  console.log("Starting database migrations...");
  
  try {
    // Pass your drizzle instance and a directory where migration files are stored
    await migrate(db, { migrationsFolder: "./migrations" });
    console.log("Migrations completed successfully!");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

main();