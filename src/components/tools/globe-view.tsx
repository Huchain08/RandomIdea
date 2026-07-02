"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  Sun,
  Moon,
  Globe2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Compass,
} from "lucide-react";

// A handful of well-known cities for the search feature. Coordinates
// are public-domain geographical facts.
const CITIES: { name: string; country: string; lat: number; lon: number; tz: string }[] = [
  { name: "New York", country: "USA", lat: 40.71, lon: -74.01, tz: "America/New_York" },
  { name: "Los Angeles", country: "USA", lat: 34.05, lon: -118.24, tz: "America/Los_Angeles" },
  { name: "London", country: "UK", lat: 51.51, lon: -0.13, tz: "Europe/London" },
  { name: "Paris", country: "France", lat: 48.85, lon: 2.35, tz: "Europe/Paris" },
  { name: "Berlin", country: "Germany", lat: 52.52, lon: 13.40, tz: "Europe/Berlin" },
  { name: "Moscow", country: "Russia", lat: 55.75, lon: 37.62, tz: "Europe/Moscow" },
  { name: "Dubai", country: "UAE", lat: 25.20, lon: 55.27, tz: "Asia/Dubai" },
  { name: "Mumbai", country: "India", lat: 19.08, lon: 72.88, tz: "Asia/Kolkata" },
  { name: "Delhi", country: "India", lat: 28.61, lon: 77.21, tz: "Asia/Kolkata" },
  { name: "Kolkata", country: "India", lat: 22.57, lon: 88.36, tz: "Asia/Kolkata" },
  { name: "Bangkok", country: "Thailand", lat: 13.76, lon: 100.50, tz: "Asia/Bangkok" },
  { name: "Singapore", country: "Singapore", lat: 1.35, lon: 103.82, tz: "Asia/Singapore" },
  { name: "Hong Kong", country: "China", lat: 22.32, lon: 114.17, tz: "Asia/Hong_Kong" },
  { name: "Shanghai", country: "China", lat: 31.23, lon: 121.47, tz: "Asia/Shanghai" },
  { name: "Beijing", country: "China", lat: 39.90, lon: 116.41, tz: "Asia/Shanghai" },
  { name: "Tokyo", country: "Japan", lat: 35.68, lon: 139.69, tz: "Asia/Tokyo" },
  { name: "Seoul", country: "South Korea", lat: 37.57, lon: 126.98, tz: "Asia/Seoul" },
  { name: "Sydney", country: "Australia", lat: -33.87, lon: 151.21, tz: "Australia/Sydney" },
  { name: "Auckland", country: "New Zealand", lat: -36.85, lon: 174.76, tz: "Pacific/Auckland" },
  { name: "São Paulo", country: "Brazil", lat: -23.55, lon: -46.63, tz: "America/Sao_Paulo" },
  { name: "Buenos Aires", country: "Argentina", lat: -34.60, lon: -58.38, tz: "America/Argentina/Buenos_Aires" },
  { name: "Mexico City", country: "Mexico", lat: 19.43, lon: -99.13, tz: "America/Mexico_City" },
  { name: "Toronto", country: "Canada", lat: 43.65, lon: -79.38, tz: "America/Toronto" },
  { name: "Cairo", country: "Egypt", lat: 30.04, lon: 31.24, tz: "Africa/Cairo" },
  { name: "Lagos", country: "Nigeria", lat: 6.52, lon: 3.38, tz: "Africa/Lagos" },
  { name: "Johannesburg", country: "South Africa", lat: -26.20, lon: 28.05, tz: "Africa/Johannesburg" },
  { name: "Nairobi", country: "Kenya", lat: -1.29, lon: 36.82, tz: "Africa/Nairobi" },
  { name: "Istanbul", country: "Turkey", lat: 41.01, lon: 28.98, tz: "Europe/Istanbul" },
  { name: "Reykjavik", country: "Iceland", lat: 64.13, lon: -21.94, tz: "Atlantic/Reykjavik" },
  { name: "Honolulu", country: "USA", lat: 21.31, lon: -157.86, tz: "Pacific/Honolulu" },
];

// SVG width and height for equirectangular projection
const W = 720;
const H = 360;

// Convert lat/lon to SVG x/y
const project = (lat: number, lon: number) => ({
  x: ((lon + 180) / 360) * W,
  y: ((90 - lat) / 180) * H,
});

function sunDeclination(date: Date): number {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000,
  );
  return 23.44 * Math.sin((2 * Math.PI * (dayOfYear - 81)) / 365);
}

function sunLongitude(date: Date): number {
  const utcHours =
    date.getUTCHours() +
    date.getUTCMinutes() / 60 +
    date.getUTCSeconds() / 3600;
  let lon = 180 - utcHours * 15;
  if (lon > 180) lon -= 360;
  if (lon < -180) lon += 360;
  return lon;
}

function isDay(lat: number, lon: number, date: Date): boolean {
  const decl = sunDeclination(date);
  const sunLon = sunLongitude(date);
  const hourAngle = ((lon - sunLon + 540) % 360) - 180;
  const latRad = (lat * Math.PI) / 180;
  const declRad = (decl * Math.PI) / 180;
  const haRad = (hourAngle * Math.PI) / 180;
  const altitude =
    Math.sin(latRad) * Math.sin(declRad) +
    Math.cos(latRad) * Math.cos(declRad) * Math.cos(haRad);
  return altitude > 0;
}

function tzOffsetHours(tz: string, date: Date): number {
  try {
    const dtf = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "shortOffset",
    });
    const parts = dtf.formatToParts(date);
    const tzPart = parts.find((p) => p.type === "timeZoneName");
    if (tzPart) {
      const m = tzPart.value.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
      if (m) {
        const sign = m[1] === "+" ? 1 : -1;
        const h = parseInt(m[2], 10);
        const min = m[3] ? parseInt(m[3], 10) : 0;
        return sign * (h + min / 60);
      }
    }
  } catch {
    // ignore
  }
  return 0;
}

export function GlobeView() {
  const [now, setNow] = useState(new Date());
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(CITIES[9]); // Default: Kolkata

  // Interactive view state: pan (in SVG x-units, 0..W with wrapping) and zoom.
  const [panX, setPanX] = useState(0);
  const [zoom, setZoom] = useState(1);
  const dragState = useRef<{
    active: boolean;
    startX: number;
    startPanX: number;
  }>({ active: false, startX: 0, startPanX: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const decl = useMemo(() => sunDeclination(now), [now]);
  const sunLon = useMemo(() => sunLongitude(now), [now]);
  const sunPos = project(decl, sunLon);
  const antiSunPos = project(-decl, sunLon + 180);

  const filtered = query.trim()
    ? CITIES.filter(
        (c) =>
          c.name.toLowerCase().includes(query.toLowerCase().trim()) ||
          c.country.toLowerCase().includes(query.toLowerCase().trim()),
      )
    : CITIES;

  const selectedIsDay = isDay(selected.lat, selected.lon, now);
  const selectedOffset = tzOffsetHours(selected.tz, now);
  const selectedTime = now.toLocaleTimeString("en-US", {
    timeZone: selected.tz,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const selectedDate = now.toLocaleDateString("en-US", {
    timeZone: selected.tz,
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const userTz =
    Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const userOffset = tzOffsetHours(userTz, now);
  const gmtDiff = selectedOffset - userOffset;
  const gmtDiffStr =
    gmtDiff === 0
      ? "same as your time"
      : `${gmtDiff > 0 ? "+" : ""}${gmtDiff.toFixed(1)} hrs from your time`;

  // Compute the longitude at the center of the current view (for the compass readout).
  const centerLon = useMemo(() => {
    // panX shifts the map left; the center of the viewport shows lon = (panX / W) * 360 - 180... 
    // Actually: at panX=0, center x = W/2 → lon = 0. Dragging right (panX > 0) shifts content right,
    // so the center shows a more western longitude.
    let lon = -(panX / W) * 360;
    while (lon > 180) lon -= 360;
    while (lon < -180) lon += 360;
    return lon;
  }, [panX]);

  // --- Drag to pan ---
  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      dragState.current = {
        active: true,
        startX: e.clientX,
        startPanX: panX,
      };
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      (e.currentTarget as HTMLElement).style.cursor = "grabbing";
    },
    [panX],
  );

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragState.current.active) return;
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    // Convert pixel delta → SVG units. Dragging right moves content right (panX increases).
    const dx = e.clientX - dragState.current.startX;
    const svgDelta = (dx / rect.width) * W;
    let next = dragState.current.startPanX + svgDelta;
    // Wrap into [-W, W] for cleanliness.
    while (next > W) next -= W;
    while (next < -W) next += W;
    setPanX(next);
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    dragState.current.active = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    (e.currentTarget as HTMLElement).style.cursor = "grab";
  }, []);

  const zoomIn = () => setZoom((z) => Math.min(4, z + 0.5));
  const zoomOut = () => setZoom((z) => Math.max(1, z - 0.5));
  const resetView = () => {
    setPanX(0);
    setZoom(1);
  };

  // When a city is selected from search, pan the map so the city is centered.
  const selectCity = (c: (typeof CITIES)[number]) => {
    setSelected(c);
    setQuery("");
    // Center the city: we want the city's x to be at W/2.
    // city.x = ((c.lon + 180) / 360) * W. panX shifts content; to put city at center, panX = W/2 - city.x.
    const cityX = ((c.lon + 180) / 360) * W;
    let nextPan = W / 2 - cityX;
    while (nextPan > W) nextPan -= W;
    while (nextPan < -W) nextPan += W;
    setPanX(nextPan);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl border-2 border-primary/15 bg-card p-3 shadow-sm">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="flex items-center gap-1 font-semibold text-amber-500">
            <Sun className="h-3 w-3" /> Sun position
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <Compass className="h-3 w-3" />
            Center lon: {centerLon.toFixed(0)}° · zoom {zoom.toFixed(1)}×
          </span>
        </div>

        {/* The map — interactive */}
        <div
          ref={containerRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          className="relative overflow-hidden rounded-xl border-2 border-primary/20 bg-gradient-to-b from-sky-100 to-blue-200 touch-none select-none"
          style={{ cursor: "grab", aspectRatio: "2 / 1" }}
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-full w-full"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: "center center",
              transition: dragState.current.active
                ? "none"
                : "transform 0.3s ease",
            }}
          >
            <defs>
              <radialGradient id="nightFade" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0" />
                <stop offset="60%" stopColor="#1e1b4b" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.7" />
              </radialGradient>
              <clipPath id="mapClip">
                <rect width={W} height={H} />
              </clipPath>
            </defs>

            {/* Ocean background (fixed, doesn't pan) */}
            <rect width={W} height={H} fill="#bae6fd" />

            {/* Pannable map content — rendered 3× for seamless horizontal wrapping */}
            <g clipPath="url(#mapClip)">
              {[panX, panX - W, panX + W].map((offset, i) => (
                <MapContent
                  key={i}
                  panOffset={offset}
                  decl={decl}
                  sunLon={sunLon}
                  sunPos={sunPos}
                  antiSunPos={antiSunPos}
                  selected={selected}
                />
              ))}
            </g>
          </svg>

          {/* Zoom controls overlay */}
          <div className="absolute right-2 top-2 flex flex-col gap-1">
            <Button
              size="sm"
              variant="secondary"
              onClick={zoomIn}
              disabled={zoom >= 4}
              className="h-7 w-7 rounded-full p-0 shadow-md"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={zoomOut}
              disabled={zoom <= 1}
              className="h-7 w-7 rounded-full p-0 shadow-md"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={resetView}
              className="h-7 w-7 rounded-full p-0 shadow-md"
              aria-label="Reset view"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Sun className="h-3 w-3 text-yellow-500" /> Daylight
          </span>
          <span className="flex items-center gap-1">
            <Moon className="h-3 w-3 text-indigo-500" /> Night
          </span>
          <span>· ✋ Drag to rotate · 🔍 Use +/− to zoom</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a city or country..."
          className="rounded-full pl-9"
        />
        {query.trim() && (
          <div className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-2xl border-2 border-primary/15 bg-card p-1 shadow-lg">
            {filtered.length === 0 && (
              <p className="p-2 text-center text-xs text-muted-foreground">
                No matches. Try another city.
              </p>
            )}
            {filtered.map((c) => (
              <button
                key={c.name}
                onClick={() => selectCity(c)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-sm hover:bg-secondary"
              >
                <span>
                  <span className="font-semibold">{c.name}</span>{" "}
                  <span className="text-xs text-muted-foreground">
                    {c.country}
                  </span>
                </span>
                <span className="text-xs">
                  {isDay(c.lat, c.lon, now) ? "☀️" : "🌙"}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected city info */}
      <div className="rounded-2xl border-2 border-primary/15 bg-gradient-to-br from-card to-secondary/30 p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Globe2 className="h-3 w-3" /> Selected location
            </p>
            <p className="text-lg font-bold">
              {selected.name}, {selected.country}
            </p>
          </div>
          <span className="text-3xl">{selectedIsDay ? "☀️" : "🌙"}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-background/60 p-2">
            <p className="text-[10px] uppercase text-muted-foreground">
              Local time
            </p>
            <p className="text-xl font-bold tabular-nums">{selectedTime}</p>
            <p className="text-xs text-muted-foreground">{selectedDate}</p>
          </div>
          <div className="rounded-xl bg-background/60 p-2">
            <p className="text-[10px] uppercase text-muted-foreground">
              GMT offset
            </p>
            <p className="text-xl font-bold">
              {selectedOffset >= 0 ? "+" : ""}
              {selectedOffset.toFixed(1)}h
            </p>
            <p className="text-xs text-muted-foreground">{gmtDiffStr}</p>
          </div>
        </div>
        <div className="mt-2 rounded-xl bg-background/60 p-2 text-center text-xs text-muted-foreground">
          Your timezone: <span className="font-semibold">{userTz}</span> (UTC
          {userOffset >= 0 ? "+" : ""}
          {userOffset.toFixed(1)})
        </div>
      </div>
    </div>
  );
}

// --- Map content (rendered 3× for seamless wrap) ---
function MapContent({
  panOffset,
  decl,
  sunLon,
  sunPos,
  antiSunPos,
  selected,
}: {
  panOffset: number;
  decl: number;
  sunLon: number;
  sunPos: { x: number; y: number };
  antiSunPos: { x: number; y: number };
  selected: { name: string; lat: number; lon: number };
}) {
  const selPos = project(selected.lat, selected.lon);
  return (
    <g transform={`translate(${panOffset}, 0)`}>
      {/* Continent silhouettes (original stylized art) */}
      <g fill="#86efac" stroke="#16a34a" strokeWidth="1" opacity="0.9">
        <path d="M 80 80 Q 60 60 90 55 L 130 50 Q 160 55 175 70 L 195 95 Q 200 120 180 140 L 165 165 Q 145 175 130 165 L 110 150 Q 95 135 85 115 Z" />
        <path d="M 200 200 Q 215 185 230 195 L 245 220 Q 250 250 240 280 L 225 305 Q 210 315 200 295 L 190 260 Q 185 230 195 210 Z" />
        <path d="M 340 70 Q 360 60 380 65 L 405 75 Q 415 90 405 100 L 385 105 Q 360 100 345 90 Z" />
        <path d="M 365 130 Q 385 120 410 130 L 430 160 Q 435 195 420 225 L 405 250 Q 385 255 375 235 L 360 200 Q 355 165 360 145 Z" />
        <path d="M 410 60 Q 450 50 500 55 L 560 65 Q 600 80 605 110 L 590 135 Q 555 145 520 135 L 480 125 Q 445 115 420 100 Z" />
        <path d="M 490 140 Q 505 135 515 145 L 520 165 Q 515 180 505 180 L 495 170 Z" />
        <path d="M 555 160 Q 580 155 605 165 L 625 175 Q 615 185 595 180 L 570 175 Z" />
        <path d="M 590 230 Q 615 220 640 230 L 660 250 Q 655 270 635 275 L 605 270 Q 585 260 585 245 Z" />
        <path d="M 0 340 Q 200 330 360 340 Q 540 350 720 340 L 720 360 L 0 360 Z" fill="#e0f2fe" stroke="#7dd3fc" />
        <path d="M 260 45 Q 280 40 290 55 L 295 75 Q 285 85 270 80 L 255 65 Z" />
        <path d="M 595 95 Q 605 90 610 100 L 612 115 Q 605 120 598 115 L 593 105 Z" />
        <path d="M 345 75 Q 355 72 358 82 L 355 92 Q 348 95 343 88 Z" />
        <path d="M 445 220 Q 455 215 458 230 L 455 250 Q 448 253 444 243 Z" />
        <path d="M 665 255 Q 675 250 678 265 L 672 280 Q 665 282 662 270 Z" />
      </g>

      {/* Grid lines */}
      <g stroke="white" strokeWidth="0.3" opacity="0.4">
        {Array.from({ length: 11 }).map((_, i) => (
          <line
            key={"lat" + i}
            x1="0"
            y1={(H / 10) * i}
            x2={W}
            y2={(H / 10) * i}
          />
        ))}
        {Array.from({ length: 19 }).map((_, i) => (
          <line
            key={"lon" + i}
            x1={(W / 18) * i}
            y1="0"
            x2={(W / 18) * i}
            y2={H}
          />
        ))}
        <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="#f59e0b" strokeWidth="0.8" />
        <line x1={W / 2} y1="0" x2={W / 2} y2={H} stroke="#f59e0b" strokeWidth="0.8" />
      </g>

      {/* Night side overlay */}
      <circle
        cx={antiSunPos.x}
        cy={antiSunPos.y}
        r={W * 0.5}
        fill="url(#nightFade)"
      />

      {/* Sun marker */}
      <g>
        <circle
          cx={sunPos.x}
          cy={sunPos.y}
          r="10"
          fill="#fde047"
          stroke="#facc15"
          strokeWidth="2"
        />
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * Math.PI) / 4;
          return (
            <line
              key={i}
              x1={sunPos.x + Math.cos(angle) * 12}
              y1={sunPos.y + Math.sin(angle) * 12}
              x2={sunPos.x + Math.cos(angle) * 18}
              y2={sunPos.y + Math.sin(angle) * 18}
              stroke="#facc15"
              strokeWidth="2"
              strokeLinecap="round"
            />
          );
        })}
      </g>

      {/* Moon marker */}
      <circle
        cx={antiSunPos.x}
        cy={antiSunPos.y}
        r="7"
        fill="#e2e8f0"
        stroke="#94a3b8"
        strokeWidth="1.5"
      />

      {/* Selected city marker */}
      <g>
        <motion.circle
          cx={selPos.x}
          cy={selPos.y}
          r="6"
          fill="#ec4899"
          stroke="white"
          strokeWidth="2"
          animate={{ scale: [1, 1.4, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={{ transformOrigin: "center" }}
        />
        <text
          x={selPos.x}
          y={selPos.y - 10}
          textAnchor="middle"
          fontSize="10"
          fontWeight="bold"
          fill="#831843"
          className="select-none"
        >
          {selected.name}
        </text>
      </g>
    </g>
  );
}
