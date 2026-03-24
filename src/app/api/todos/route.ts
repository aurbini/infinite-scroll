import { db } from "@/db";
import { todos } from "@/db/schema";
import { gt, asc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { createTodoSchema, toggleTodoSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cursorParam = searchParams.get("cursor");
  const limit = 10;

  const cursor =
    cursorParam != null && cursorParam !== ""
      ? Number(cursorParam)
      : null;
  if (cursor !== null && (Number.isNaN(cursor) || cursor < 0)) {
    return NextResponse.json(
      { error: "Invalid cursor" },
      { status: 400 }
    );
  }

  const data = await db
    .select()
    .from(todos)
    .where(cursor != null ? gt(todos.id, cursor) : undefined)
    .orderBy(asc(todos.id))
    .limit(limit);

  const nextCursor = data.length === limit ? data[data.length - 1].id : null;

  return NextResponse.json({ data, nextCursor });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const parsed = createTodoSchema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Invalid request";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  const { title, description } = parsed.data;
  const [row] = await db
    .insert(todos)
    .values({
      title,
      description: description ?? null,
    })
    .returning();
  if (!row) {
    return NextResponse.json(
      { error: "Failed to create todo" },
      { status: 500 }
    );
  }
  const todo = {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
  return NextResponse.json(todo);
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const parsed = toggleTodoSchema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Invalid request";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
  const { id } = parsed.data;
  const [existing] = await db.select().from(todos).where(eq(todos.id, id));
  if (!existing)
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });

  const [row] = await db
    .update(todos)
    .set({ completed: true })
    .where(eq(todos.id, id))
    .returning();
  if (!row) {
    return NextResponse.json(
      { error: "Failed to update todo" },
      { status: 500 }
    );
  }
  const todo = {
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
  return NextResponse.json(todo);
}
