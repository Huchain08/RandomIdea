"use client";

import { useSeason, SEASONS, Season } from "@/components/season-provider";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";

export function SeasonSwitcher() {
  const { season, setSeason } = useSeason();

  return (
    <TooltipProvider delayDuration={200}>
      <div className="inline-flex items-center gap-1 rounded-full border-2 border-primary/20 bg-card/80 p-1 shadow-md backdrop-blur">
        {SEASONS.map((s) => {
          const active = season === s.id;
          return (
            <Tooltip key={s.id}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSeason(s.id as Season)}
                  className={`relative h-9 w-9 rounded-full p-0 text-lg transition-all ${
                    active
                      ? "bg-primary text-primary-foreground scale-110 shadow-lg"
                      : "hover:bg-accent/40"
                  }`}
                  aria-label={`Switch to ${s.label} theme`}
                  aria-pressed={active}
                >
                  <span className={active ? "animate-bounce-in" : ""}>
                    {s.emoji}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="text-xs">
                <p className="font-semibold">{s.label}</p>
                <p className="text-muted-foreground">{s.description}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
