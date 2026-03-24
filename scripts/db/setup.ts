// scripts/db/setup.ts
import { execSync } from "child_process";
import { createDatabase } from "./create-db";
import { seedDatabase } from "./seed";

async function setup() {
  try {
    console.log("1. Starting database setup...");

    // 1. Ensure the physical DB exists
    await createDatabase();

    console.log(`2. Pushing schema to database...`);
    // This runs the Drizzle CLI command directly from this script
    execSync("npx drizzle-kit push --force", { stdio: "inherit" });

    console.log("3. Running seed script...");
    await seedDatabase();

    console.log("Setup complete!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Setup failed:", error);
    process.exit(1);
  }
}

setup();
