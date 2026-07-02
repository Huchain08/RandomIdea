"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { RotateCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function CoinFlip() {
  const [result, setResult] = useState<"heads" | "tails" | null>(null);
  const [pendingResult, setPendingResult] = useState<"heads" | "tails" | null>(
    null,
  );
  const [flipping, setFlipping] = useState(false);
  const [history, setHistory] = useState<("heads" | "tails")[]>([]);
  const { toast } = useToast();

  const flip = () => {
    if (flipping) return;
    // Pre-determine the result so we can land on the correct face.
    const r: "heads" | "tails" = Math.random() < 0.5 ? "heads" : "tails";
    setPendingResult(r);
    setFlipping(true);
    setResult(null);
    setTimeout(() => {
      setResult(r);
      setHistory((h) => [r, ...h].slice(0, 12));
      setFlipping(false);
      toast({
        title: `${r === "heads" ? "Heads" : "Tails"}! 🎉`,
        description: "Flip again?",
      });
    }, 1800);
  };

  // Compute the final rotation. 5 full spins (1800°) lands on heads (0°).
  // Add 180° to land on tails. Each flip starts from 0 for predictability.
  const targetRotation = pendingResult
    ? 1800 + (pendingResult === "tails" ? 180 : 0)
    : 0;

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      <div className="relative h-40 w-40" style={{ perspective: "1000px" }}>
        <motion.div
          className="relative h-full w-full"
          animate={{
            rotateY: flipping ? targetRotation : 0,
            scale: flipping ? [1, 1.15, 1] : 1,
          }}
          transition={{
            rotateY: { duration: flipping ? 1.8 : 0.4, ease: "easeOut" },
            scale: { duration: 1.8, ease: "easeInOut" },
          }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Heads face — visible at rotateY(0) */}
          <div
            className="absolute inset-0 flex items-center justify-center rounded-full border-4 border-yellow-300 bg-gradient-to-br from-yellow-200 via-amber-300 to-yellow-400 text-5xl shadow-2xl"
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="flex flex-col items-center">
              <span className="text-6xl">👑</span>
              <span className="mt-1 text-xs font-bold text-amber-900">HEADS</span>
            </div>
          </div>
          {/* Tails face — visible at rotateY(180) */}
          <div
            className="absolute inset-0 flex items-center justify-center rounded-full border-4 border-amber-400 bg-gradient-to-br from-amber-300 via-orange-300 to-amber-500 text-5xl shadow-2xl"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="flex flex-col items-center">
              <span className="text-6xl">🌟</span>
              <span className="mt-1 text-xs font-bold text-orange-900">TAILS</span>
            </div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence mode="wait">
        {result && !flipping && (
          <motion.div
            key={result + Math.random()}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-2xl font-extrabold text-primary"
          >
            {result === "heads" ? "Heads! 👑" : "Tails! 🌟"}
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={flip}
        disabled={flipping}
        size="lg"
        className="rounded-full px-8 text-base shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        <RotateCw className={`mr-2 h-5 w-5 ${flipping ? "animate-spin" : ""}`} />
        {flipping ? "Flipping..." : "Flip the Coin!"}
      </Button>

      {history.length > 0 && (
        <div className="w-full">
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Recent flips
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {history.map((h, i) => (
              <span
                key={i}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-sm"
                title={h}
              >
                {h === "heads" ? "👑" : "🌟"}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
