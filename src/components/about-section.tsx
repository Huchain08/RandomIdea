"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Linkedin, Instagram, MessageCircle, Heart } from "lucide-react";

// Social links provided by the user in the original PDF brief.
const SOCIALS = [
  {
    name: "LinkedIn",
    handle: "Hussain Baig",
    href: "https://www.linkedin.com/in/hussain-baig-90b832384?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    icon: Linkedin,
    color: "from-blue-500 to-blue-700",
    hoverColor: "hover:bg-blue-50",
  },
  {
    name: "Instagram",
    handle: "_mohd_hussain_0001",
    href: "https://instagram.com/_mohd_hussain_0001",
    icon: Instagram,
    color: "from-pink-500 via-red-500 to-yellow-500",
    hoverColor: "hover:bg-pink-50",
  },
  {
    name: "Discord",
    handle: "_hussain_0001",
    href: "https://discord.com/users/_hussain_0001",
    icon: MessageCircle,
    color: "from-indigo-500 to-purple-600",
    hoverColor: "hover:bg-indigo-50",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="mx-auto mt-12 w-full max-w-4xl rounded-3xl border-2 border-primary/15 bg-card/80 p-6 shadow-md backdrop-blur sm:p-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="flex flex-col items-center gap-4 text-center"
      >
        <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-primary/30 bg-gradient-to-br from-primary/20 to-accent/20 shadow-lg">
          <img
            src="/lamda.jpg"
            alt="Lambda mascot"
            className="h-full w-full object-cover"
          />
        </div>
        <h2 className="text-2xl font-black sm:text-3xl">
          About this little corner of the internet
        </h2>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          A colorful, lively collection of tiny tools you didn&apos;t know you
          needed — built with love as a fully client-side playground. No
          accounts, no servers, no tracking. Every click stays in your browser.
          Pick a season, pet the cat, roll a die, write a note, or watch the
          world spin between day and night.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
            100% client-side
          </span>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
            No backend
          </span>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
            Saves to your browser
          </span>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
            4 seasons themes
          </span>
        </div>

        <div className="mt-6 w-full">
          <p className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Find me on
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {SOCIALS.map((s) => (
              <motion.a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className={`group flex flex-col items-center gap-2 rounded-2xl border-2 border-primary/15 bg-card p-4 shadow-sm transition-all ${s.hoverColor}`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${s.color} text-white shadow-md`}
                >
                  <s.icon className="h-6 w-6" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.handle}</p>
                </div>
              </motion.a>
            ))}
          </div>
        </div>

        <p className="mt-6 flex items-center gap-1 text-xs text-muted-foreground">
          Made with <Heart className="h-3 w-3 fill-pink-500 text-pink-500" /> and
          a lot of caffeine · 2026
        </p>
      </motion.div>
    </section>
  );
}
