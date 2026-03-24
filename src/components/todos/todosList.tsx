"use client";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useInView } from "react-intersection-observer";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { TodoCard } from "./todoCard";
import { type Todo } from "@/types/todo";
import { fetchTodos } from "@/lib/api";
import { TODOS_QUERY_KEY } from "@/lib/queries";

export default function TodosList() {
  const { ref, inView } = useInView();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: TODOS_QUERY_KEY,
      queryFn: ({ pageParam }) => fetchTodos(pageParam),
      initialPageParam: null as number | null,
      getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
      staleTime: 60 * 1000,
    });

  // Automatically trigger fetch when the bottom element is in view
  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  return (
    <div className="space-y-4">
      {data?.pages.map((page) =>
        page.data.map((todo: Todo) => <TodoCard key={todo.id} todo={todo} />)
      )}

      {/* Target element for Intersection Observer */}
      <div ref={ref} className="py-4 flex justify-center">
        {isFetchingNextPage ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : hasNextPage ? (
          "Load more"
        ) : (
          "No more todos"
        )}
      </div>
    </div>
  );
}
