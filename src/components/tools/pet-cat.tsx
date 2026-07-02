"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Heart, RotateCcw } from "lucide-react";

// Original cute cat character — not based on any copyrighted design.
// Drawn entirely from scratch as an inline SVG.
export function PetCat() {
  const [pets, setPets] = useState(0);
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>(
    [],
  );
  const [mood, setMood] = useState<"calm" | "happy" | "blissful">("calm");
  const [purring, setPurring] = useState(false);
  const heartId = useRef(0);

  const pet = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    let clientX: number, clientY: number;
    if ("touches" in e && e.touches[0]) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const id = heartId.current++;
    setHearts((h) => [...h, { id, x, y }]);
    setTimeout(() => setHearts((h) => h.filter((heart) => heart.id !== id)), 1200);
    setPets((p) => {
      const newP = p + 1;
      if (newP < 5) setMood("calm");
      else if (newP < 15) setMood("happy");
      else setMood("blissful");
      return newP;
    });
    setPurring(true);
    setTimeout(() => setPurring(false), 400);
  }, []);

  const reset = () => {
    setPets(0);
    setMood("calm");
    setHearts([]);
  };

  const moodText =
    mood === "calm"
      ? "Feeling cozy..."
      : mood === "happy"
        ? "Purring happily!"
        : "In pure bliss! ✨";

  const eyeY = purring ? 2 : 0;
  const mouthScale = mood === "blissful" ? 1.4 : mood === "happy" ? 1.1 : 1;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        {/* The cat — original SVG */}
        <motion.button
          onClick={pet}
          onMouseDown={pet}
          onTouchStart={pet}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          animate={purring ? { y: [0, -4, 0] } : { y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative cursor-pointer touch-none select-none rounded-full bg-gradient-to-b from-pink-100 to-amber-100 p-4 shadow-xl outline-none"
          aria-label="Pet the cat"
        >
          <svg
            width="180"
            height="180"
            viewBox="0 0 200 200"
            className="overflow-visible"
          >
            {/* Tail */}
            <motion.path
              d="M 155 130 Q 185 110 175 80 Q 170 60 155 65"
              fill="none"
              stroke="#f9a8d4"
              strokeWidth="14"
              strokeLinecap="round"
              animate={purring ? { d: "M 155 130 Q 190 120 185 90 Q 180 70 165 75" } : {}}
              transition={{ duration: 0.3 }}
            />
            <motion.path
              d="M 155 130 Q 185 110 175 80 Q 170 60 155 65"
              fill="none"
              stroke="#ec4899"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.3"
            />

            {/* Body */}
            <ellipse
              cx="100"
              cy="135"
              rx="55"
              ry="40"
              fill="#fbcfe8"
              stroke="#f9a8d4"
              strokeWidth="2"
            />
            {/* Belly */}
            <ellipse cx="100" cy="145" rx="35" ry="25" fill="#fce7f3" />

            {/* Head */}
            <circle
              cx="100"
              cy="80"
              r="48"
              fill="#fbcfe8"
              stroke="#f9a8d4"
              strokeWidth="2"
            />

            {/* Ears */}
            <path
              d="M 60 50 L 70 25 L 85 50 Z"
              fill="#fbcfe8"
              stroke="#f9a8d4"
              strokeWidth="2"
            />
            <path
              d="M 115 50 L 130 25 L 140 50 Z"
              fill="#fbcfe8"
              stroke="#f9a8d4"
              strokeWidth="2"
            />
            <path d="M 65 45 L 72 32 L 80 45 Z" fill="#f9a8d4" />
            <path d="M 120 45 L 128 32 L 135 45 Z" fill="#f9a8d4" />

            {/* Eyes */}
            <motion.ellipse
              cx="82"
              cy={78 + eyeY}
              rx="6"
              ry={purring ? 2 : 8}
              fill="#1f2937"
              animate={{ ry: purring ? 1.5 : mood === "blissful" ? 4 : 8 }}
            />
            <motion.ellipse
              cx="118"
              cy={78 + eyeY}
              rx="6"
              ry={purring ? 2 : 8}
              fill="#1f2937"
              animate={{ ry: purring ? 1.5 : mood === "blissful" ? 4 : 8 }}
            />
            {/* Eye sparkles */}
            {!purring && (
              <>
                <circle cx="84" cy="75" r="1.8" fill="white" />
                <circle cx="120" cy="75" r="1.8" fill="white" />
              </>
            )}

            {/* Nose */}
            <path
              d="M 96 92 L 104 92 L 100 96 Z"
              fill="#ec4899"
            />

            {/* Mouth */}
            <motion.g
              animate={{ scale: mouthScale }}
              style={{ transformOrigin: "100px 98px" }}
            >
              <path
                d="M 100 96 Q 95 102 90 99"
                fill="none"
                stroke="#1f2937"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 100 96 Q 105 102 110 99"
                fill="none"
                stroke="#1f2937"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </motion.g>

            {/* Whiskers */}
            <line x1="60" y1="90" x2="78" y2="92" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="60" y1="95" x2="78" y2="95" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="122" y1="92" x2="140" y2="90" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="122" y1="95" x2="140" y2="95" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" />

            {/* Cheek blush */}
            <circle cx="70" cy="92" r="6" fill="#f472b6" opacity="0.5" />
            <circle cx="130" cy="92" r="6" fill="#f472b6" opacity="0.5" />

            {/* Paws */}
            <ellipse cx="80" cy="170" rx="10" ry="6" fill="#fbcfe8" stroke="#f9a8d4" strokeWidth="2" />
            <ellipse cx="120" cy="170" rx="10" ry="6" fill="#fbcfe8" stroke="#f9a8d4" strokeWidth="2" />
          </svg>

          {/* Floating hearts */}
          <AnimatePresence>
            {hearts.map((h) => (
              <motion.div
                key={h.id}
                initial={{ opacity: 1, scale: 0.5, x: h.x - 12, y: h.y - 12 }}
                animate={{ opacity: 0, scale: 1.5, y: h.y - 80 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="pointer-events-none absolute left-0 top-0 text-2xl"
              >
                <Heart className="h-6 w-6 fill-pink-500 text-pink-500" />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.button>
      </div>

      <div className="text-center">
        <motion.p
          key={mood}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-lg font-bold text-primary"
        >
          {moodText}
        </motion.p>
        <p className="text-sm text-muted-foreground">
          Pets: <span className="font-bold text-foreground">{pets}</span>
        </p>
      </div>

      {purring && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-full bg-pink-100 px-3 py-1 text-xs font-bold text-pink-700"
        >
          purr~ 💕
        </motion.div>
      )}

      <Button
        onClick={reset}
        variant="outline"
        size="sm"
        className="rounded-full"
      >
        <RotateCcw className="mr-2 h-3.5 w-3.5" /> Reset
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        Click or tap the cat to pet it. The more you pet, the happier it gets!
      </p>
    </div>
  );
}
