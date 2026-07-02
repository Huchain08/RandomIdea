"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, Trash2, Sparkles, Type } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// A curated set of Unicode "font" transformations — original mapping of
// code points (not copyrighted typefaces). Each transforms ASCII letters
// into decorative Unicode look-alikes that can be pasted anywhere.
const STYLES: {
  name: string;
  emoji: string;
  transform: (s: string) => string;
}[] = [
  {
    name: "Bold",
    emoji: "Bold",
    transform: (s) =>
      s.replace(/[a-z]/gi, (c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90)
          return String.fromCodePoint(0x1d400 + (code - 65));
        if (code >= 97 && code <= 122)
          return String.fromCodePoint(0x1d41a + (code - 97));
        return c;
      }),
  },
  {
    name: "Italic",
    emoji: "Italic",
    transform: (s) =>
      s.replace(/[a-z]/gi, (c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90)
          return String.fromCodePoint(0x1d434 + (code - 65));
        if (code >= 97 && code <= 122)
          return String.fromCodePoint(0x1d44e + (code - 97));
        return c;
      }),
  },
  {
    name: "Bold Italic",
    emoji: "Bold",
    transform: (s) =>
      s.replace(/[a-z]/gi, (c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90)
          return String.fromCodePoint(0x1d468 + (code - 65));
        if (code >= 97 && code <= 122)
          return String.fromCodePoint(0x1d482 + (code - 97));
        return c;
      }),
  },
  {
    name: "Script",
    emoji: "Script",
    transform: (s) =>
      s.replace(/[a-z]/gi, (c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90)
          return String.fromCodePoint(0x1d4d0 + (code - 65));
        if (code >= 97 && code <= 122)
          return String.fromCodePoint(0x1d4ea + (code - 97));
        return c;
      }),
  },
  {
    name: "Double-struck",
    emoji: "Double",
    transform: (s) =>
      s.replace(/[a-z]/gi, (c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90)
          return String.fromCodePoint(0x1d538 + (code - 65));
        if (code >= 97 && code <= 122)
          return String.fromCodePoint(0x1d552 + (code - 97));
        return c;
      }),
  },
  {
    name: "Monospace",
    emoji: "Mono",
    transform: (s) =>
      s.replace(/[a-z]/gi, (c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90)
          return String.fromCodePoint(0x1d670 + (code - 65));
        if (code >= 97 && code <= 122)
          return String.fromCodePoint(0x1d68a + (code - 97));
        return c;
      }),
  },
  {
    name: "Circled",
    emoji: "Circle",
    transform: (s) =>
      s.replace(/[a-z]/gi, (c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90)
          return String.fromCodePoint(0x24b6 + (code - 65));
        if (code >= 97 && code <= 122)
          return String.fromCodePoint(0x24d0 + (code - 97));
        return c;
      }),
  },
  {
    name: "Squared",
    emoji: "Square",
    transform: (s) =>
      s.replace(/[a-z]/gi, (c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90)
          return String.fromCodePoint(0x1f130 + (code - 65));
        if (code >= 97 && code <= 122)
          return String.fromCodePoint(0x1f130 + (code - 97 + 32));
        return c;
      }),
  },
  {
    name: "Fullwidth",
    emoji: "Full",
    transform: (s) =>
      s.replace(/[!-~]/g, (c) =>
        String.fromCodePoint(c.charCodeAt(0) + 0xfee0),
      ),
  },
  {
    name: "Strikethrough",
    emoji: "Strike",
    transform: (s) => s.split("").join("\u0336") + "\u0336",
  },
  {
    name: "Underline",
    emoji: "Under",
    transform: (s) => s.split("").join("\u0332") + "\u0332",
  },
  {
    name: "Bubble",
    emoji: "Bubble",
    transform: (s) =>
      s.replace(/[a-z]/gi, (c) => {
        const code = c.charCodeAt(0);
        if (code >= 65 && code <= 90)
          return String.fromCodePoint(0x24b6 + (code - 65));
        if (code >= 97 && code <= 122)
          return String.fromCodePoint(0x24d0 + (code - 97));
        return c;
      }),
  },
];

export function FontStyler() {
  const [input, setInput] = useState("Type something fun!");
  const [copied, setCopied] = useState<string | null>(null);
  const { toast } = useToast();

  const copy = async (text: string, name: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(name);
      setTimeout(() => setCopied(null), 1500);
      toast({ title: `Copied ${name}! 📋` });
    } catch {
      toast({ title: "Couldn't copy 😢", variant: "destructive" });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Type className="h-4 w-4 text-primary" />
        <Label className="text-xs font-semibold uppercase tracking-wide">
          Your text
        </Label>
      </div>
      <Input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Type here..."
        className="text-base"
      />

      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Styled versions — tap to copy
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setInput("")}
          className="h-7 rounded-full text-xs"
        >
          <Trash2 className="mr-1 h-3 w-3" /> Clear
        </Button>
      </div>

      <div className="grid max-h-80 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {STYLES.map((style) => {
          const out = style.transform(input || " ");
          return (
            <motion.button
              key={style.name}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => copy(out, style.name)}
              className="group flex flex-col gap-1 rounded-2xl border-2 border-primary/15 bg-card p-3 text-left shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary">
                  {style.name}
                </span>
                <Copy
                  className={`h-3 w-3 transition-opacity ${
                    copied === style.name
                      ? "text-green-500 opacity-100"
                      : "text-muted-foreground opacity-0 group-hover:opacity-100"
                  }`}
                />
              </div>
              <div className="break-words text-base font-medium leading-snug">
                {out}
              </div>
            </motion.button>
          );
        })}
      </div>
      <p className="flex items-center gap-1 text-center text-xs text-muted-foreground">
        <Sparkles className="h-3 w-3" />
        Tip: pastes cleanly into Instagram bios, Discord nicknames, tweets, etc.
      </p>
    </div>
  );
}
