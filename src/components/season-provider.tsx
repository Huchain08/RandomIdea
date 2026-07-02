"use client";

import {
  createContext,
  useContext,
  ReactNode,
} from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";

export type Season = "spring" | "summer" | "autumn" | "winter";

export const SEASONS: {
  id: Season;
  label: string;
  emoji: string;
  description: string;
  gradient: string;
}[] = [
  {
    id: "spring",
    label: "Spring",
    emoji: "🌸",
    description: "Cherry blossoms & fresh leaves",
    gradient: "from-pink-300 via-rose-200 to-green-200",
  },
  {
    id: "summer",
    label: "Summer",
    emoji: "☀️",
    description: "Sunshine & tropical vibes",
    gradient: "from-yellow-300 via-orange-200 to-cyan-300",
  },
  {
    id: "autumn",
    label: "Autumn",
    emoji: "🍂",
    description: "Falling leaves & cozy warmth",
    gradient: "from-orange-400 via-amber-300 to-red-300",
  },
  {
    id: "winter",
    label: "Winter",
    emoji: "❄️",
    description: "Snowy serenity & icy calm",
    gradient: "from-blue-200 via-indigo-200 to-cyan-100",
  },
];

interface SeasonContextValue {
  season: Season;
  setSeason: (s: Season) => void;
}

const SeasonContext = createContext<SeasonContextValue | undefined>(undefined);

const STORAGE_KEY = "you-didnt-know-season";

export function SeasonProvider({ children }: { children: ReactNode }) {
  const [season, setSeason] = useLocalStorage<Season>(STORAGE_KEY, "spring");

  // Apply the data-season attribute to <html> whenever it changes.
  // useSyncExternalStore already keeps the value in sync with localStorage,
  // but the DOM attribute needs a side-effect.
  useSeasonAttribute(season);

  return (
    <SeasonContext.Provider value={{ season, setSeason }}>
      {children}
    </SeasonContext.Provider>
  );
}

function useSeasonAttribute(season: Season) {
  // Inline effect-like behavior: set attribute on every render (idempotent).
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-season", season);
  }
}

export function useSeason() {
  const ctx = useContext(SeasonContext);
  if (!ctx) {
    return {
      season: "spring" as Season,
      setSeason: () => {},
    };
  }
  return ctx;
}
