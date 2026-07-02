"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar as CalIcon, Clock, Plus, X, Gift } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";

interface Bday {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
}

const STORAGE_KEY = "ydky-birthdays";

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = dateStr.split("-").map(Number);
  let next = new Date(today.getFullYear(), m - 1, d);
  if (next < today) next = new Date(today.getFullYear() + 1, m - 1, d);
  return Math.ceil((next.getTime() - today.getTime()) / 86400000);
}

function formatAge(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  const today = new Date();
  let age = today.getFullYear() - y;
  const thisYearBday = new Date(today.getFullYear(), m - 1, d);
  if (today < thisYearBday) age--;
  return age;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function BirthdayList() {
  const [bdays, setBdays] = useLocalStorage<Bday[]>(STORAGE_KEY, []);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [now, setNow] = useState(new Date());
  const { toast } = useToast();

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const add = () => {
    if (!name.trim() || !date) {
      toast({ title: "Add a name and a date!", variant: "destructive" });
      return;
    }
    setBdays((b) => [
      ...b,
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        date,
      },
    ]);
    setName("");
    setDate("");
    toast({ title: "Birthday added! 🎂" });
  };

  const remove = (id: string) => setBdays((b) => b.filter((x) => x.id !== id));

  const sorted = [...bdays].sort((a, b) => daysUntil(a.date) - daysUntil(b.date));
  const upcoming = sorted.find((b) => daysUntil(b.date) === 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted/50 p-3 text-center text-xs">
        <div>
          <p className="text-muted-foreground">Today</p>
          <p className="font-bold">
            {MONTHS[now.getMonth()]} {now.getDate()}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Time</p>
          <p className="font-bold tabular-nums">
            {now.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>

      {upcoming && (
        <div className="rounded-2xl border-2 border-yellow-300 bg-gradient-to-r from-yellow-50 to-pink-50 p-3 text-center shadow-sm">
          <p className="text-sm font-bold text-yellow-800">
            🎉 Today is {upcoming.name}'s birthday! 🎂
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="flex-1"
        />
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="flex-1"
        />
        <Button onClick={add} className="rounded-full">
          <Plus className="mr-1 h-4 w-4" /> Add
        </Button>
      </div>

      <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {sorted.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-primary/20 p-6 text-center text-sm text-muted-foreground">
            <Gift className="mx-auto mb-2 h-10 w-10 opacity-40" />
            No birthdays yet. Add someone special!
          </div>
        )}
        {sorted.map((b) => {
          const days = daysUntil(b.date);
          const age = formatAge(b.date);
          return (
            <div
              key={b.id}
              className="group flex items-center gap-3 rounded-2xl border-2 border-primary/15 bg-card p-3 shadow-sm"
            >
              <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full bg-gradient-to-br from-pink-300 to-purple-300 text-white shadow">
                <span className="text-[9px] font-bold uppercase">
                  {MONTHS[Number(b.date.split("-")[1]) - 1]}
                </span>
                <span className="text-base font-black leading-none">
                  {b.date.split("-")[2]}
                </span>
              </div>
              <div className="flex-1">
                <p className="font-bold">{b.name}</p>
                <p className="text-xs text-muted-foreground">
                  Turning {age + (days === 0 ? 0 : 1)} ·{" "}
                  {days === 0
                    ? "Today! 🎉"
                    : days === 1
                      ? "Tomorrow!"
                      : `in ${days} days`}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => remove(b.id)}
                className="h-8 w-8 rounded-full p-0 text-destructive opacity-0 group-hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
