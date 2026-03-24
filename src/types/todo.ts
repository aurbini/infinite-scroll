import { InfiniteData } from "@tanstack/react-query";

export type Todo = {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TodosPage = { data: Todo[]; nextCursor: number | null };

export type TodosCache = InfiniteData<TodosPage, number | null>;
