#  You Didn't Know You Needed It

A colorful, lively, **100% client-side** mini-toolkit built with Next.js 16, React 19, Tailwind CSS 4, and Framer Motion. Fourteen tiny tools live in one page — flip a coin, roll a die, take a rich note, draw a doodle, watch the sun crawl across the world, pet a cat, breathe through a focus session, and more. Switch the whole vibe with the four-seasons theme picker.

Everything runs in the browser. No accounts, no servers, no tracking. Every note, todo, drawing, and tally is saved to `localStorage`.

---

## ✨ Features

### Four Seasons Themes 🌸☀️🍂❄️
Switch between Spring, Summer, Autumn, and Winter — each with its own palette, gradient background, and emoji. Your choice is remembered across visits.

### Fourteen Mini-Tools

| # | Tool | What it does |
|---|------|-------------|
| 🪙 | **Flip a Coin** | 3D-animated coin flip with heads/tails history |
| 🎲 | **Roll a Die** | Animated d6 with roll history and average stats |
| 🔢 | **Tally Counter** | Increment/decrement counter, auto-saved |
| 🍪 | **To-Do & Achieve** | Cookie-flavored task list with achievement trophies |
| 🧮 | **Scientific Calculator** | Trig, logs, factorial, π, e, DEG/RAD, 2nd functions, keyboard support |
| ⚗️ | **Periodic Table** | All 118 elements, searchable, tap for details |
| 🔤 | **Font Styler** | 12 Unicode font styles — copy & paste anywhere |
| 📝 | **Note to Self** | Rich notes with **text, bullets, image upload, drawing canvas, tables**, export to Markdown, and a **clear button** |
| 🎨 | **Draw Zone** | Full canvas with 10 colors, adjustable brush, eraser, undo (30 steps), and PNG export |
| 📅 | **Calendar & Clock** | Monthly calendar with per-day notes + adjustable live clock |
| 🎂 | **Birthday List** | Never miss a birthday — live countdowns and "today" alerts |
| 🌍 | **Day & Night Globe** | World map with live sun position, day/night terminator, city search, and GMT converter |
| 🐱 | **Pet the Cat** | Click to pet an original cute cat — watch the mood climb from calm → happy → blissful |
| 🧘 | **Zen Timer** | Focus/meditation/break/sleep presets with **live-synthesized BGM** (rain, om, chimes, drone) via Web Audio API |

### About Section
Links to the creator's LinkedIn, Instagram, and Discord.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router) + React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + shadcn/ui components
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **State persistence**: `localStorage` via a custom `useLocalStorage` hook (built on `useSyncExternalStore` for SSR safety)
- **Audio**: Web Audio API (no audio files — all BGM is synthesized live)

---

## 🚀 Run Locally

### Prerequisites
- [Node.js](https://nodejs.org/) 18.18+ or 20+
- A package manager: [npm](https://www.npmjs.com/), [pnpm](https://pnpm.io/), or [bun](https://bun.sh/)

### Steps

```bash
# 1. Install dependencies
npm install        # or: pnpm install / bun install

# 2. Start the dev server
npm run dev        # or: pnpm dev / bun run dev

# 3. Open the app
#    Visit http://localhost:3000 in your browser
```

That's it — the app runs entirely in the browser. No environment variables, no database, no API keys needed.



## 📝 Notes

- All data (notes, todos, tallies, birthdays, calendar notes, theme choice) is stored in your browser's `localStorage`. Clearing your browser data resets everything.
- The cat character is an original SVG illustration drawn from scratch.
- The scientific calculator has an original UI — not a copy of any specific brand.
- All BGM sounds in the Zen Timer are synthesized live with the Web Audio API (no audio files, fully offline).

---

Made with ❤️ and a lot of caffeine,By Hussain! for all
