"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Plus,
  Trash2,
  Cookie,
  Trophy,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";

interface Todo {
  id: string;
  text: string;
  done: boolean;
  achieved: boolean;
  createdAt: number;
}

const STORAGE_KEY = "ydky-todos";

const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export function TodoList() {
  const [todos, setTodos] = useLocalStorage<Todo[]>(STORAGE_KEY, []);
  const [text, setText] = useState("");
  const { toast } = useToast();

  const add = () => {
    if (!text.trim()) return;
    setTodos((t) => [
      {
        id: uid(),
        text: text.trim(),
        done: false,
        achieved: false,
        createdAt: Date.now(),
      },
      ...t,
    ]);
    setText("");
    toast({ title: "Added! 📝" });
  };

  const toggle = (id: string) =>
    setTodos((t) =>
      t.map((x) =>
        x.id === id ? { ...x, done: !x.done, achieved: !x.done } : x,
      ),
    );

  const remove = (id: string) => {
    setTodos((t) => t.filter((x) => x.id !== id));
    toast({ title: "Removed 🗑️" });
  };

  const clearAll = () => {
    setTodos([]);
    toast({ title: "Cleared everything! 🧹" });
  };

  const remaining = todos.filter((t) => !t.done).length;
  const achieved = todos.filter((t) => t.achieved).length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
          <Cookie className="h-3.5 w-3.5" /> {todos.length} total
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
          <Sparkles className="h-3.5 w-3.5" /> {remaining} to do
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
          <Trophy className="h-3.5 w-3.5" /> {achieved} achieved
        </div>
      </div>

      <div className="flex gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add something to do or achieve..."
          className="rounded-full"
        />
        <Button onClick={add} className="rounded-full px-4 shadow-md">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>

      <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {todos.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-2xl border-2 border-dashed border-primary/20 p-8 text-center text-sm text-muted-foreground"
            >
              <Cookie className="mx-auto mb-2 h-10 w-10 opacity-40" />
              No tasks yet. Add your first one above! 🍪
            </motion.div>
          )}
          {todos.map((todo) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`group flex items-center gap-3 rounded-2xl border-2 p-3 transition-all ${
                todo.done
                  ? "border-green-300 bg-green-50"
                  : "border-primary/15 bg-card"
              }`}
            >
              <Checkbox
                checked={todo.done}
                onCheckedChange={() => toggle(todo.id)}
                className="h-5 w-5"
              />
              <span
                className={`flex-1 text-sm ${
                  todo.done
                    ? "text-muted-foreground line-through"
                    : "text-foreground"
                }`}
              >
                {todo.text}
              </span>
              {todo.achieved && (
                <Trophy className="h-4 w-4 text-yellow-500" aria-label="Achieved" />
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => remove(todo.id)}
                className="h-8 w-8 rounded-full p-0 text-destructive hover:bg-destructive/10"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {todos.length > 0 && (
        <Button
          variant="outline"
          onClick={clearAll}
          className="self-center rounded-full"
          size="sm"
        >
          <RotateCcw className="mr-2 h-3.5 w-3.5" /> Clear all
        </Button>
      )}
    </div>
  );
}

