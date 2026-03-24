import type { Todo, TodosPage } from "@/types/todo";

const getBase = () =>
  typeof window === "undefined"
    ? (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000")
    : "";

export async function fetchTodos(cursor: number | null): Promise<TodosPage> {
  const base = getBase();
  const url =
    cursor != null ? `${base}/api/todos?cursor=${cursor}` : `${base}/api/todos`;
  const res = await fetch(url);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { error?: string }).error ?? "Failed to fetch todos",
    );
  }
  return data as TodosPage;
}

export async function createTodo(
  title: string,
  description?: string | null
): Promise<Todo> {
  const base = getBase();
  const res = await fetch(`${base}/api/todos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { error?: string }).error ?? "Failed to create todo",
    );
  }
  return data as Todo;
}

export async function toggleTodo(id: number): Promise<Todo> {
  const base = getBase();
  const res = await fetch(`${base}/api/todos`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { error?: string }).error ?? "Failed to toggle todo",
    );
  }
  return data as Todo;
}
