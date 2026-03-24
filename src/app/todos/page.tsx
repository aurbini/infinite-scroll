// app/todos/page.tsx
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import TodosList from "@/components/todos/todosList";
import { AddTodoModal } from "@/components/todos/addTodoModal";
import { fetchTodos } from "@/lib/api";
import { TODOS_QUERY_KEY } from "@/lib/queries";

export default async function todosPage() {
  const queryClient = new QueryClient();

  await queryClient.prefetchInfiniteQuery({
    queryKey: TODOS_QUERY_KEY,
    queryFn: ({ pageParam }) => fetchTodos(pageParam),
    initialPageParam: null as number | null,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="mx-auto w-full max-w-4xl px-6 py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-semibold">My Todos</h1>
          <AddTodoModal />
        </div>
        <TodosList />
      </div>
    </HydrationBoundary>
  );
}
