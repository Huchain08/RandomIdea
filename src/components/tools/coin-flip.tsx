"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { RotateCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function CoinFlip() {
  const [result, setResult] = useState<"heads" | "tails" | null>(null);
  const [flipping, setFlipping] = useState(false);
  const [history, setHistory] = useState<("heads" | "tails")[]>([]);
  // The absolute Y rotation the coin currently rests at. We accumulate so
  // every flip is a forward tumble that lands on the correct face.
  const [rotation, setRotation] = useState(0);
  // The face currently shown (used to pick the right static display when
  // not animating — heads at 0°/360°, tails at 180°).
  const [face, setFace] = useState<"heads" | "tails">("heads");
  const animatingRef = useRef(false);
  const { toast } = useToast();

  const flip = () => {
    if (flipping) return;
    const r: "heads" | "tails" = Math.random() < 0.5 ? "heads" : "tails";

    // Compute how many degrees forward we need to tumble so that, starting
    // from the current rotation, we land showing the chosen face.
    //   - heads is shown at rotation ≡ 0 (mod 360)
    //   - tails is shown at rotation ≡ 180 (mod 360)
    const currentMod = ((rotation % 360) + 360) % 360;
    const targetMod = r === "heads" ? 0 : 180;
    let delta = targetMod - currentMod;
    if (delta <= 0) delta += 360; // always tumble forward
    // Add 5 full spins for drama.
    const totalDelta = 360 * 5 + delta;
    const newRotation = rotation + totalDelta;

    setFlipping(true);
    setResult(null);
    setRotation(newRotation);

    // After the animation finishes, commit the result.
    setTimeout(() => {
      setFace(r);
      setResult(r);
      setHistory((h) => [r, ...h].slice(0, 12));
      setFlipping(false);
      toast({
        title: `${r === "heads" ? "Heads" : "Tails"}! 🎉`,
        description: "Flip again?",
      });
    }, 1800);
  };

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      <div className="relative h-40 w-40" style={{ perspective: "1000px" }}>
        <motion.div
          className="relative h-full w-full"
          animate={{ rotateY: rotation, scale: flipping ? [1, 1.15, 1] : 1 }}
          transition={{
            rotateY: { duration: 1.8, ease: "easeOut" },
            scale: { duration: 1.8, ease: "easeInOut" },
          }}
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Heads face — visible when rotateY ≡ 0 (mod 360) */}
          <div
            className="absolute inset-0 flex items-center justify-center rounded-full border-4 border-yellow-300 bg-gradient-to-br from-yellow-200 via-amber-300 to-yellow-400 text-5xl shadow-2xl"
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="flex flex-col items-center">
              <span className="text-6xl">👑</span>
              <span className="mt-1 text-xs font-bold text-amber-900">HEADS</span>
            </div>
          </div>
          {/* Tails face — visible when rotateY ≡ 180 (mod 360) */}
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
