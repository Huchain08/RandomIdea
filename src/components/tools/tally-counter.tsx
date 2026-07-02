"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Plus, Minus, RotateCcw, Hash } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";

const STORAGE_KEY = "ydky-tally";

export function TallyCounter() {
  const [count, setCount] = useLocalStorage<number>(STORAGE_KEY, 0);
  const [pulse, setPulse] = useState<"up" | "down" | null>(null);
  const { toast } = useToast();

  const increment = () => {
    setCount((c) => c + 1);
    setPulse("up");
    setTimeout(() => setPulse(null), 200);
  };
  const decrement = () => {
    setCount((c) => c - 1);
    setPulse("down");
    setTimeout(() => setPulse(null), 200);
  };
  const reset = () => {
    setCount(0);
    toast({ title: "Counter reset! 🔄" });
  };

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      <div className="relative flex h-44 w-44 items-center justify-center rounded-3xl border-4 border-primary/30 bg-card shadow-2xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={count}
            initial={{ scale: 1.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`text-6xl font-black tabular-nums ${
              pulse === "up"
                ? "text-green-500"
                : pulse === "down"
                  ? "text-red-500"
                  : "text-primary"
            }`}
          >
            {count}
          </motion.div>
        </AnimatePresence>
        <Hash className="absolute right-4 top-4 h-5 w-5 text-muted-foreground/40" />
      </div>

      <div className="flex items-center gap-3">
        <Button
          onClick={decrement}
          size="lg"
          variant="outline"
          className="h-16 w-16 rounded-2xl border-2 p-0 shadow-md transition-transform hover:scale-105 active:scale-95"
          aria-label="Decrement"
        >
          <Minus className="h-7 w-7" />
        </Button>
        <Button
          onClick={increment}
          size="lg"
          className="h-20 w-20 rounded-2xl border-2 p-0 text-2xl font-black shadow-lg transition-transform hover:scale-105 active:scale-95"
          aria-label="Increment"
        >
          <Plus className="h-8 w-8" />
        </Button>
        <Button
          onClick={reset}
          size="lg"
          variant="outline"
          className="h-16 w-16 rounded-2xl border-2 p-0 shadow-md transition-transform hover:scale-105 active:scale-95"
          aria-label="Reset"
        >
          <RotateCcw className="h-6 w-6" />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Your count is saved automatically in this browser.
      </p>
    </div>
  );
}
