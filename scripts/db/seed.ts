// src/db/seed.ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import "dotenv/config";

import * as schema from "@/db/schema";

const connectionString = process.env.DATABASE_URL!;
const client = postgres(connectionString);
const db = drizzle(client, { schema });

export async function seedDatabase() {
  console.log("🌱 Seeding database...");

  // 1. Optional: Clear existing data
  await db.delete(schema.todos);

  // 2. Insert dummy Todos
  const newTodos = [
    { title: "Buy groceries", completed: false },
    { title: "Finish Next.js to do app", completed: true },
    { title: "Do the laundry", completed: false },
    { title: "Clean the house", completed: false },
  ];

  await db.insert(schema.todos).values(newTodos);

  console.log("✅ Seeding finished successfully!");
  process.exit(0);
}
