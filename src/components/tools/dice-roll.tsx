"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Dices, RotateCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

export function DiceRoll() {
  const [value, setValue] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<number[]>([]);
  const { toast } = useToast();

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    const interval = setInterval(() => {
      setValue(Math.floor(Math.random() * 6) + 1);
    }, 100);
    setTimeout(() => {
      clearInterval(interval);
      const final = Math.floor(Math.random() * 6) + 1;
      setValue(final);
      setHistory((h) => [final, ...h].slice(0, 12));
      setRolling(false);
      toast({
        title: `Rolled a ${final}! 🎲`,
      });
    }, 900);
  };

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      <motion.div
        className="flex h-32 w-32 items-center justify-center rounded-3xl border-4 border-primary/30 bg-gradient-to-br from-primary to-accent text-7xl shadow-2xl"
        animate={
          rolling
            ? { rotate: [0, 180, 360, 540, 720], scale: [1, 1.15, 0.9, 1.1, 1] }
            : { rotate: 0, scale: 1 }
        }
        transition={{ duration: rolling ? 0.9 : 0.3 }}
        key={value}
      >
        <span className="drop-shadow-lg">{FACES[value - 1]}</span>
      </motion.div>

      <AnimatePresence mode="wait">
        {!rolling && (
          <motion.div
            key={value}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-2xl font-extrabold text-primary"
          >
            You rolled: {value}
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={roll}
        disabled={rolling}
        size="lg"
        className="rounded-full px-8 text-base shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        {rolling ? (
          <RotateCw className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <Dices className="mr-2 h-5 w-5" />
        )}
        {rolling ? "Rolling..." : "Roll the Die!"}
      </Button>

      {history.length > 0 && (
        <div className="w-full">
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Recent rolls · Average:{" "}
            {(
              history.reduce((a, b) => a + b, 0) / history.length
            ).toFixed(2)}
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {history.map((n, i) => (
              <span
                key={i}
                className="flex h-7 min-w-7 items-center justify-center rounded-full bg-secondary px-2 text-xs font-bold"
              >
                {FACES[n - 1]}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
