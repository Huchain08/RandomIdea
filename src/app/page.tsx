"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SeasonSwitcher } from "@/components/season-switcher";
import { useSeason, SEASONS } from "@/components/season-provider";
import { AboutSection } from "@/components/about-section";
import { CoinFlip } from "@/components/tools/coin-flip";
import { DiceRoll } from "@/components/tools/dice-roll";
import { TallyCounter } from "@/components/tools/tally-counter";
import { TodoList } from "@/components/tools/todo-list";
import { ScientificCalculator } from "@/components/tools/scientific-calculator";
import { PeriodicTable } from "@/components/tools/periodic-table";
import { FontStyler } from "@/components/tools/font-styler";
import { NotesTool } from "@/components/tools/notes";
import { DrawZone } from "@/components/tools/draw-zone";
import { CalendarTool } from "@/components/tools/calendar-tool";
import { BirthdayList } from "@/components/tools/birthday-list";
import { GlobeView } from "@/components/tools/globe-view";
import { PetCat } from "@/components/tools/pet-cat";
import { ZenTimer } from "@/components/tools/zen-timer";
import {
  Coins,
  Dices,
  Hash,
  Cookie,
  Calculator,
  Atom,
  Type,
  StickyNote,
  Pencil,
  CalendarDays,
  Cake,
  Globe2,
  Cat,
  Timer,
  Sparkles,
  X,
} from "lucide-react";

type ToolId =
  | "coin"
  | "dice"
  | "tally"
  | "todo"
  | "calc"
  | "periodic"
  | "font"
  | "notes"
  | "draw"
  | "calendar"
  | "birthday"
  | "globe"
  | "cat"
  | "timer";

interface Tool {
  id: ToolId;
  title: string;
  description: string;
  emoji: string;
  icon: React.ElementType;
  gradient: string;
  component: React.ComponentType;
  wide?: boolean;
}

const TOOLS: Tool[] = [
  {
    id: "coin",
    title: "Flip a Coin",
    description: "Heads or tails? Let fate decide.",
    emoji: "🪙",
    icon: Coins,
    gradient: "from-yellow-300 to-amber-400",
    component: CoinFlip,
  },
  {
    id: "dice",
    title: "Roll a Die",
    description: "Classic d6 with history & stats.",
    emoji: "🎲",
    icon: Dices,
    gradient: "from-rose-300 to-pink-400",
    component: DiceRoll,
  },
  {
    id: "tally",
    title: "Tally Counter",
    description: "Count anything, saved automatically.",
    emoji: "🔢",
    icon: Hash,
    gradient: "from-sky-300 to-cyan-400",
    component: TallyCounter,
  },
  {
    id: "todo",
    title: "To-Do & Achieve",
    description: "Cookies-flavored task list with trophies.",
    emoji: "🍪",
    icon: Cookie,
    gradient: "from-orange-300 to-amber-400",
    component: TodoList,
  },
  {
    id: "calc",
    title: "Scientific Calc",
    description: "Trig, logs, factorial, π, e, and more.",
    emoji: "🧮",
    icon: Calculator,
    gradient: "from-slate-400 to-slate-600",
    component: ScientificCalculator,
  },
  {
    id: "periodic",
    title: "Periodic Table",
    description: "All 118 elements, searchable & tappable.",
    emoji: "⚗️",
    icon: Atom,
    gradient: "from-violet-300 to-purple-400",
    component: PeriodicTable,
    wide: true,
  },
  {
    id: "font",
    title: "Font Styler",
    description: "12 Unicode fonts — copy & paste anywhere.",
    emoji: "🔤",
    icon: Type,
    gradient: "from-fuchsia-300 to-pink-400",
    component: FontStyler,
  },
  {
    id: "notes",
    title: "Note to Self",
    description: "Rich notes with images, drawings, bullets, tables.",
    emoji: "📝",
    icon: StickyNote,
    gradient: "from-emerald-300 to-teal-400",
    component: NotesTool,
    wide: true,
  },
  {
    id: "draw",
    title: "Draw Zone",
    description: "Full canvas with colors, undo, and export.",
    emoji: "🎨",
    icon: Pencil,
    gradient: "from-cyan-300 to-blue-400",
    component: DrawZone,
  },
  {
    id: "calendar",
    title: "Calendar & Clock",
    description: "Monthly view + adjustable live clock.",
    emoji: "📅",
    icon: CalendarDays,
    gradient: "from-lime-300 to-green-400",
    component: CalendarTool,
  },
  {
    id: "birthday",
    title: "Birthday List",
    description: "Never miss a birthday — countdowns included.",
    emoji: "🎂",
    icon: Cake,
    gradient: "from-pink-300 to-rose-400",
    component: BirthdayList,
  },
  {
    id: "globe",
    title: "Day & Night Globe",
    description: "See where the sun shines right now.",
    emoji: "🌍",
    icon: Globe2,
    gradient: "from-indigo-300 to-blue-500",
    component: GlobeView,
    wide: true,
  },
  {
    id: "cat",
    title: "Pet the Cat",
    description: "Click to pet. Watch the mood climb.",
    emoji: "🐱",
    icon: Cat,
    gradient: "from-rose-300 to-orange-300",
    component: PetCat,
  },
  {
    id: "timer",
    title: "Zen Timer",
    description: "Focus, meditate, break — with live BGM.",
    emoji: "🧘",
    icon: Timer,
    gradient: "from-purple-300 to-indigo-400",
    component: ZenTimer,
  },
];

export default function Home() {
  const [activeTool, setActiveTool] = useState<Tool | null>(null);
  const { season } = useSeason();

  const currentSeason = SEASONS.find((s) => s.id === season) || SEASONS[0];

  return (
    <main className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-primary/10 bg-background/80 backdrop-blur-lg">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <motion.div
              initial={{ rotate: -10, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary to-accent shadow-md"
            >
              <img
                src="/icon.svg"
                alt="Logo"
                className="h-full w-full object-cover"
              />
            </motion.div>
            <div className="hidden sm:block">
              <p className="text-sm font-black leading-tight">
                You Didn&apos;t Know
              </p>
              <p className="text-[10px] leading-tight text-muted-foreground">
                You Needed It
              </p>
            </div>
          </a>
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="rounded-full text-xs"
            >
              <a href="#about">About</a>
            </Button>
            <SeasonSwitcher />
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        id="top"
        className="relative overflow-hidden px-4 pt-10 pb-6 sm:pt-16"
      >
        {/* Floating decorations */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {["🌸", "✨", "🍃", "🌟", "💫", "🎈"].map((emoji, i) => (
            <motion.div
              key={i}
              className="absolute text-3xl opacity-50 sm:text-4xl"
              style={{
                left: `${10 + i * 15}%`,
                top: `${15 + (i % 3) * 25}%`,
              }}
              animate={{
                y: [0, -20, 0],
                rotate: [0, 15, -15, 0],
              }}
              transition={{
                duration: 4 + i,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {emoji}
            </motion.div>
          ))}
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-primary/20 bg-card/80 px-4 py-1.5 text-xs font-semibold shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              A cozy all-in-one toolkit · 100% client-side
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-4 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-4xl font-black leading-tight text-transparent animate-rainbow sm:text-6xl"
          >
            You didn&apos;t know you needed it
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mx-auto mt-4 max-w-2xl text-sm text-muted-foreground sm:text-lg"
          >
            Fourteen tiny tools living in one colorful page. Flip a coin, roll a
            die, take a note, draw a doodle, watch the sun crawl across the
            world, pet a cat, breathe through a focus session — and switch the
            whole vibe with the four seasons picker up top.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-6 flex flex-wrap justify-center gap-2"
          >
            <Button
              onClick={() =>
                setActiveTool(
                  TOOLS.find((t) => t.id === "notes") || TOOLS[0],
                )
              }
              size="lg"
              className="rounded-full shadow-lg"
            >
              <StickyNote className="mr-2 h-5 w-5" /> Open your note
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full"
            >
              <a href="#tools">
                <Sparkles className="mr-2 h-4 w-4" /> Browse all 14 tools
              </a>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Tool grid */}
      <section
        id="tools"
        className="mx-auto w-full max-w-6xl px-4 py-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool, i) => (
            <motion.button
              key={tool.id}
              onClick={() => setActiveTool(tool)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.04 }}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`group relative flex flex-col items-start gap-2 overflow-hidden rounded-3xl border-2 border-primary/15 bg-card p-5 text-left shadow-md transition-all hover:shadow-xl hover:border-primary/40 ${
                tool.wide ? "sm:col-span-2 lg:col-span-2" : ""
              }`}
            >
              {/* Gradient backdrop */}
              <div
                className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${tool.gradient} opacity-20 blur-2xl transition-all group-hover:opacity-40`}
              />
              <div className="flex w-full items-center justify-between">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.gradient} text-2xl shadow-md transition-transform group-hover:scale-110 group-hover:rotate-3`}
                >
                  {tool.emoji}
                </div>
                <tool.icon className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-bold transition-colors group-hover:text-primary">
                  {tool.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {tool.description}
                </p>
              </div>
              <span className="mt-auto text-xs font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100">
                Open →
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* About */}
      <AboutSection />

      {/* Footer */}
      <footer className="mt-auto border-t border-primary/10 px-4 py-6">
        <div className="mx-auto w-full max-w-6xl text-center text-xs text-muted-foreground">
          <p>
            Built with React · Next.js · Tailwind · Framer Motion · Web Audio
            API · ❤️
          </p>
          <p className="mt-1">
            All data lives in your browser&apos;s localStorage. Clearing your
            browser data resets everything.
          </p>
        </div>
      </footer>

      {/* Tool dialog */}
      <AnimatePresence>
        {activeTool && (
          <Dialog
            open={!!activeTool}
            onOpenChange={(o) => !o && setActiveTool(null)}
          >
            <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto p-0">
              <DialogHeader className="sticky top-0 z-10 border-b border-primary/10 bg-card/95 p-4 backdrop-blur">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${activeTool.gradient} text-xl shadow`}
                  >
                    {activeTool.emoji}
                  </div>
                  <div>
                    <DialogTitle className="text-lg">
                      {activeTool.title}
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                      {activeTool.description}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <div className="p-4">
                <activeTool.component />
              </div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </main>
  );
}
