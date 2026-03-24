"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { toggleTodo } from "@/lib/api";
import { toast } from "sonner";
import { Todo, TodosCache } from "@/types/todo";
import { TODOS_QUERY_KEY } from "@/lib/queries";

export function TodoCard({ todo }: { todo: Todo }) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => toggleTodo(todo.id),

    // Optimistically update the todo
    onMutate: async (checked: boolean) => {
      await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY });
      const previousTodos = queryClient.getQueryData<TodosCache>(TODOS_QUERY_KEY);

      queryClient.setQueryData<TodosCache>(TODOS_QUERY_KEY, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: page.data.map((item) =>
              item.id === todo.id ? { ...item, completed: checked } : item,
            ),
          })),
          pageParams: old.pageParams,
        };
      });

      return { previousTodos };
    },
    // Roll back to the previous state if the mutation fails
    onError: (err, _variables, context) => {
      if (context?.previousTodos != null) {
        queryClient.setQueryData(TODOS_QUERY_KEY, context.previousTodos);
      }
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to toggle todo. Rolling back...",
      );
    },
  });
  const handleCheckedChange = (checked: boolean | "indeterminate") => {
    if (checked === "indeterminate") return;
    mutation.mutate(checked);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-row items-center gap-3">
          <Checkbox
            checked={todo.completed}
            onCheckedChange={handleCheckedChange}
            disabled={mutation.isPending}
          />
          <div className="min-w-0 flex-1">
            <CardTitle
              className={cn(
                "text-left",
                todo.completed && "text-muted-foreground line-through",
              )}
            >
              {todo.title}
            </CardTitle>
            {todo.description && (
              <CardDescription className="text-left">
                {todo.description}
              </CardDescription>
            )}
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
