"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Clock,
  RotateCcw,
} from "lucide-react";
import { useLocalStorage } from "@/hooks/use-local-storage";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const STORAGE_KEY = "ydky-calendar-notes";

interface NoteMap {
  [dateKey: string]: string;
}

export function CalendarTool() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
  );
  const [notes, setNotes] = useLocalStorage<NoteMap>(STORAGE_KEY, {});
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else setViewMonth((m) => m + 1);
  };
  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelected(
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
    );
  };

  const dateKey = (d: number) =>
    `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  const isToday = (d: number) => {
    const t = new Date();
    return (
      d === t.getDate() &&
      viewMonth === t.getMonth() &&
      viewYear === t.getFullYear()
    );
  };

  const adjustTime = (deltaHours: number) => {
    setNow(new Date(now.getTime() + deltaHours * 3600000));
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Live clock with time adjuster */}
      <div className="rounded-2xl border-2 border-primary/15 bg-card p-3 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <p className="flex items-center gap-1 text-xs font-semibold uppercase text-muted-foreground">
            <Clock className="h-3 w-3" /> Live clock (adjustable)
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setNow(new Date())}
            className="h-7 rounded-full px-2 text-xs"
          >
            <RotateCcw className="mr-1 h-3 w-3" /> Reset
          </Button>
        </div>
        <p className="text-center text-3xl font-black tabular-nums">
          {now.toLocaleTimeString()}
        </p>
        <p className="mb-2 text-center text-xs text-muted-foreground">
          {now.toLocaleDateString(undefined, {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
        <div className="flex flex-wrap justify-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => adjustTime(-24)}
            className="h-7 rounded-full text-xs"
          >
            -1 day
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => adjustTime(-1)}
            className="h-7 rounded-full text-xs"
          >
            -1 hr
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => adjustTime(1)}
            className="h-7 rounded-full text-xs"
          >
            +1 hr
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => adjustTime(24)}
            className="h-7 rounded-full text-xs"
          >
            +1 day
          </Button>
        </div>
      </div>

      {/* Calendar */}
      <div className="rounded-2xl border-2 border-primary/15 bg-card p-3 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={prevMonth}
            className="h-8 w-8 rounded-full p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="text-center">
            <p className="flex items-center gap-1 text-sm font-bold">
              <CalendarDays className="h-4 w-4 text-primary" />
              {MONTHS[viewMonth]} {viewYear}
            </p>
            <button
              onClick={goToday}
              className="text-[10px] text-primary underline-offset-2 hover:underline"
            >
              Jump to today
            </button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={nextMonth}
            className="h-8 w-8 rounded-full p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-muted-foreground">
          {DAYS.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((d, i) => {
            if (d === null) return <div key={i} />;
            const key = dateKey(d);
            const isSelected = selected === key;
            const today = isToday(d);
            const hasNote = !!notes[key];
            return (
              <button
                key={i}
                onClick={() => setSelected(key)}
                className={`relative flex aspect-square items-center justify-center rounded-lg text-xs font-semibold transition-all hover:scale-105 ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow"
                    : today
                      ? "bg-accent text-accent-foreground ring-2 ring-accent"
                      : "hover:bg-secondary"
                }`}
              >
                {d}
                {hasNote && (
                  <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-current opacity-70" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected date note */}
      <div className="rounded-2xl border-2 border-primary/15 bg-card p-3 shadow-sm">
        <p className="mb-1 text-xs font-bold text-primary">
          Notes for {selected}
        </p>
        <textarea
          value={notes[selected] || ""}
          onChange={(e) =>
            setNotes((n) => ({ ...n, [selected]: e.target.value }))
          }
          placeholder="Add a reminder, event, or note for this day..."
          className="min-h-[60px] w-full resize-y rounded-xl border border-primary/15 bg-background p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>
    </div>
  );
}
