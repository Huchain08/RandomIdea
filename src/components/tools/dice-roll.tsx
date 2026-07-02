"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Dices, RotateCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// 3D die using CSS 3D transforms. Each face is positioned with rotateX/Y +
// translateZ so they form a cube. To bring face N to the front, we rotate
// the cube by the inverse of that face's orientation.
//
// Face layout (standard opposite-faces-sum-to-7 die):
//   1 ↔ 6, 2 ↔ 5, 3 ↔ 4
// Face orientations (cube edge = 96px, so translateZ = 48px):
const FACE_TRANSFORMS: Record<number, string> = {
  1: "rotateY(0deg) translateZ(48px)",
  2: "rotateY(90deg) translateZ(48px)",
  3: "rotateX(90deg) translateZ(48px)",
  4: "rotateX(-90deg) translateZ(48px)",
  5: "rotateY(-90deg) translateZ(48px)",
  6: "rotateY(180deg) translateZ(48px)",
};

// To show face N facing the viewer, apply the inverse rotation to the cube.
// (Derived by negating the face's rotateX/Y and swapping order.)
const CUBE_ROTATION_TO_SHOW: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

// Pip layout for each face (positions on a 3×3 grid, 1-indexed).
const PIP_POSITIONS: Record<number, [number, number][]> = {
  1: [[2, 2]],
  2: [[1, 1], [3, 3]],
  3: [[1, 1], [2, 2], [3, 3]],
  4: [[1, 1], [1, 3], [3, 1], [3, 3]],
  5: [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3]],
  6: [[1, 1], [1, 3], [2, 1], [2, 3], [3, 1], [3, 3]],
};

function DieFace({ value }: { value: number }) {
  return (
    <div
      className="absolute inset-0 grid grid-cols-3 grid-rows-3 rounded-2xl border-2 border-white/40 bg-gradient-to-br from-rose-400 to-pink-600 p-2 shadow-inner"
      style={{ transform: FACE_TRANSFORMS[value], backfaceVisibility: "hidden" }}
    >
      {Array.from({ length: 9 }).map((_, i) => {
        const col = (i % 3) + 1;
        const row = Math.floor(i / 3) + 1;
        const hasPip = PIP_POSITIONS[value].some(
          ([c, r]) => c === col && r === row,
        );
        return (
          <div
            key={i}
            className="flex items-center justify-center p-1"
          >
            {hasPip && (
              <span className="h-3.5 w-3.5 rounded-full bg-white shadow-md" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function DiceRoll() {
  const [value, setValue] = useState(1);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<number[]>([]);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const spinAccumulator = useRef({ x: 0, y: 0 });
  const { toast } = useToast();

  const roll = () => {
    if (rolling) return;
    setRolling(true);

    // Rapidly cycle the displayed face during the roll for a tumbling effect.
    const tumbleInterval = setInterval(() => {
      setValue(Math.floor(Math.random() * 6) + 1);
    }, 90);

    setTimeout(() => {
      clearInterval(tumbleInterval);
      const final = Math.floor(Math.random() * 6) + 1;
      setValue(final);

      // Land the cube on the correct face. Add 3 extra full spins along each
      // axis so the cube visibly tumbles before settling.
      const target = CUBE_ROTATION_TO_SHOW[final];
      spinAccumulator.current.x += 360 * 3 + (target.x - (spinAccumulator.current.x % 360));
      spinAccumulator.current.y += 360 * 3 + (target.y - (spinAccumulator.current.y % 360));
      setRotation({ x: spinAccumulator.current.x, y: spinAccumulator.current.y });

      setHistory((h) => [final, ...h].slice(0, 12));
      setRolling(false);
      toast({
        title: `Rolled a ${final}! 🎲`,
      });
    }, 900);
  };

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {/* 3D die stage */}
      <div
        className="flex h-40 w-40 items-center justify-center"
        style={{ perspective: "600px" }}
      >
        <motion.div
          className="relative h-24 w-24"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transition: rolling
              ? "none"
              : "transform 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          {[1, 2, 3, 4, 5, 6].map((v) => (
            <DieFace key={v} value={v} />
          ))}
        </motion.div>
      </div>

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
            {(history.reduce((a, b) => a + b, 0) / history.length).toFixed(2)}
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {history.map((n, i) => (
              <span
                key={i}
                className="flex h-7 min-w-7 items-center justify-center rounded-full bg-secondary px-2 text-xs font-bold"
              >
                {n}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
