// src/db/create-db.ts
import postgres from "postgres";
import "dotenv/config";

export async function createDatabase() {
  const connectionString = process.env.DATABASE_URL!;

  // 1. Parse the database name from the URL
  // Example: postgresql://user:pass@localhost:5432/my_new_db -> "my_new_db"
  const dbName = new URL(connectionString).pathname.slice(1);

  // 2. Connect to the 'postgres' system database to run CREATE commands
  // We replace the target DB name with 'postgres' in the connection string
  const systemUrl = connectionString.replace(`/${dbName}`, "/postgres");
  const sql = postgres(systemUrl);

  try {
    console.log(`Checking if database "${dbName}" exists...`);

    // Check if it already exists to avoid errors
    const exists =
      await sql`SELECT 1 FROM pg_database WHERE datname = ${dbName}`;

    if (exists.length === 0) {
      await sql`CREATE DATABASE ${sql(dbName)}`;
      console.log(`✅ Database "${dbName}" created successfully.`);
    } else {
      console.log(`ℹ️ Database "${dbName}" already exists.`);
    }
  } catch (err) {
    console.error("❌ Failed to create database:", err);
  } finally {
    await sql.end();
  }
}
