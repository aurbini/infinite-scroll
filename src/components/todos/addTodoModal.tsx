"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogBackdrop,
  DialogPopup,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createTodo } from "@/lib/api";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Todo, TodosCache } from "@/types/todo";
import { TODOS_QUERY_KEY } from "@/lib/queries";

export function AddTodoModal() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => createTodo(title.trim(), description.trim() || null),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: TODOS_QUERY_KEY });
      const previousTodos =
        queryClient.getQueryData<TodosCache>(TODOS_QUERY_KEY);
      const optimisticTodo: Todo = {
        id: -1,
        title: title.trim(),
        description: description.trim() || null,
        completed: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      queryClient.setQueryData<TodosCache>(TODOS_QUERY_KEY, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page, i) =>
            i === 0 ? { ...page, data: [optimisticTodo, ...page.data] } : page,
          ),
          pageParams: old.pageParams,
        };
      });
      return { previousTodos };
    },
    onError: (err, _variables, context) => {
      if (context?.previousTodos != null) {
        queryClient.setQueryData(TODOS_QUERY_KEY, context.previousTodos);
      }
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to add todo. Rolling back...",
      );
    },
    onSettled: (newTodo) => {
      if (!newTodo) return;
      queryClient.setQueryData<TodosCache>(TODOS_QUERY_KEY, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: page.data.map((t) => (t.id === -1 ? newTodo : t)),
          })),
          pageParams: old.pageParams,
        };
      });
    },
    onSuccess: () => {
      setTitle("");
      setDescription("");
      setOpen(false);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    mutation.mutate();
  };

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setTitle("");
      setDescription("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger className={buttonVariants({ size: "sm" })}>
        <Plus className="size-4" />
        Add Todo
      </DialogTrigger>
      <DialogPortal>
        <DialogBackdrop />
        <DialogPopup>
          <DialogTitle>Add Todo</DialogTitle>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label htmlFor="title" className="mb-1 block text-sm font-medium">
                Title
              </label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to be done?"
                autoFocus
              />
            </div>
            <div>
              <label
                htmlFor="description"
                className="mb-1 block text-sm font-medium"
              >
                Description (optional)
              </label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add details..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <DialogClose
                type="button"
                className={buttonVariants({ variant: "outline" })}
              >
                Cancel
              </DialogClose>
              <Button
                type="submit"
                disabled={mutation.isPending || !title.trim()}
              >
                {mutation.isPending ? "Adding..." : "Add"}
              </Button>
            </div>
          </form>
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
