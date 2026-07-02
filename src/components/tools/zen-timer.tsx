"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Flower2,
  Brain,
  Coffee,
  Moon,
  Pencil,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type SessionType = "study" | "meditation" | "break" | "sleep";
const PRESETS: Record<
  SessionType,
  { label: string; minutes: number; emoji: string; color: string; sound: Sound }
> = {
  study: {
    label: "Focus Study",
    minutes: 25,
    emoji: "🧠",
    color: "from-violet-300 to-indigo-300",
    sound: "rain",
  },
  meditation: {
    label: "Meditation",
    minutes: 10,
    emoji: "🌸",
    color: "from-pink-300 to-rose-300",
    sound: "om",
  },
  break: {
    label: "Cozy Break",
    minutes: 5,
    emoji: "☕",
    color: "from-amber-300 to-orange-300",
    sound: "chime",
  },
  sleep: {
    label: "Wind Down",
    minutes: 15,
    emoji: "🌙",
    color: "from-blue-300 to-indigo-400",
    sound: "drone",
  },
};

type Sound = "rain" | "om" | "chime" | "drone" | "none";

const SOUND_LABELS: Record<Sound, string> = {
  rain: "🌧️ Rain",
  om: "🕉️ Om chant",
  chime: "🔔 Soft chimes",
  drone: "🌌 Ambient drone",
  none: "🔇 Silence",
};

export function ZenTimer() {
  const [sessionType, setSessionType] = useState<SessionType>("study");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [customMin, setCustomMin] = useState(25);
  const [bgmOn, setBgmOn] = useState(false);
  const [sound, setSound] = useState<Sound>("rain");
  const { toast } = useToast();

  const audioCtxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<any[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // --- Audio helpers (declared before effects that use them) ---

  const stopBgm = useCallback(() => {
    nodesRef.current.forEach((n) => {
      try {
        if (n.stop) n.stop();
        if (n.disconnect) n.disconnect();
      } catch {
        // already stopped
      }
    });
    nodesRef.current = [];
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
    }
  }, []);

  const playChime = useCallback(() => {
    const Ctx =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.15);
      gain.gain.linearRampToValueAtTime(
        0.25,
        ctx.currentTime + i * 0.15 + 0.05,
      );
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + i * 0.15 + 2,
      );
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 2);
    });
    setTimeout(() => ctx.close(), 4000);
  }, []);

  const startBgm = useCallback(() => {
    if (audioCtxRef.current) stopBgm();
    const Ctx =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    audioCtxRef.current = ctx;
    const nodes: any[] = [];

    if (sound === "rain") {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let b0 = 0,
        b1 = 0,
        b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99 * b0 + white * 0.05;
        b1 = 0.96 * b1 + white * 0.1;
        b2 = 0.85 * b2 + white * 0.2;
        data[i] = (b0 + b1 + b2) * 0.4;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1500;
      filter.Q.value = 0.5;
      const gain = ctx.createGain();
      gain.gain.value = 0.4;
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start();
      nodes.push(noise, filter, gain);
    } else if (sound === "om") {
      // Rich "Om" chant — fundamental + harmonic series with slow breathing
      // swell, slight detune for warmth, and a sub-bass drone.
      const fundamental = 110; // A2 — comfortable chant pitch
      // Harmonic series: 1x (root), 1.5x (perfect fifth), 2x (octave),
      // 2.5x, 3x, 4x, 5x. Lower harmonics louder; higher ones add shimmer.
      const harmonics = [
        { ratio: 1.0, gain: 0.22, type: "sine" as OscillatorType },
        { ratio: 1.5, gain: 0.12, type: "sine" as OscillatorType },
        { ratio: 2.0, gain: 0.14, type: "sine" as OscillatorType },
        { ratio: 2.5, gain: 0.05, type: "triangle" as OscillatorType },
        { ratio: 3.0, gain: 0.06, type: "sine" as OscillatorType },
        { ratio: 4.0, gain: 0.04, type: "sine" as OscillatorType },
        { ratio: 5.0, gain: 0.025, type: "triangle" as OscillatorType },
      ];
      // Master channel with a gentle low-pass to soften the top end.
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.9;
      const masterFilter = ctx.createBiquadFilter();
      masterFilter.type = "lowpass";
      masterFilter.frequency.value = 2000;
      masterFilter.Q.value = 0.5;
      masterGain.connect(masterFilter).connect(ctx.destination);

      // Slow breathing LFO (0.07 Hz ≈ 14-second breath cycle) modulates
      // the master volume for a meditative swell.
      const breathLfo = ctx.createOscillator();
      breathLfo.type = "sine";
      breathLfo.frequency.value = 0.07;
      const breathDepth = ctx.createGain();
      breathDepth.gain.value = 0.3;
      const breathOffset = ctx.createConstantSource();
      breathOffset.offset.value = 0.7;
      breathLfo.connect(breathDepth).connect(masterGain.gain);
      breathOffset.connect(masterGain.gain);
      breathLfo.start();
      breathOffset.start();
      nodes.push(breathLfo, breathDepth, breathOffset, masterGain, masterFilter);

      harmonics.forEach((h, i) => {
        const osc = ctx.createOscillator();
        osc.type = h.type;
        const baseFreq = fundamental * h.ratio;
        osc.frequency.value = baseFreq;
        // Slight detune for a chorus/shimmer effect.
        osc.detune.value = (i - 3) * 4;
        const gain = ctx.createGain();
        gain.gain.value = h.gain;
        osc.connect(gain).connect(masterGain);
        osc.start();
        // Slow vibrato — different rate per harmonic so they don't sync up.
        const vibrato = ctx.createOscillator();
        vibrato.type = "sine";
        vibrato.frequency.value = 0.5 + i * 0.13;
        const vibratoDepth = ctx.createGain();
        vibratoDepth.gain.value = baseFreq * 0.004; // ~0.4% pitch wobble
        vibrato.connect(vibratoDepth).connect(osc.frequency);
        vibrato.start();
        nodes.push(osc, gain, vibrato, vibratoDepth);
      });
    } else if (sound === "chime") {
      const playBell = () => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const freqs = [523.25, 659.25, 783.99];
        osc.frequency.value = freqs[Math.floor(Math.random() * 3)];
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 4);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 4);
      };
      playBell();
      const bellInterval = setInterval(playBell, 5000);
      nodes.push({ stop: () => clearInterval(bellInterval) } as any);
    } else if (sound === "drone") {
      [55, 82.5, 110, 165].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        const gain = ctx.createGain();
        gain.gain.value = 0.08;
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        nodes.push(osc, gain);
      });
    }
    nodesRef.current = nodes;
  }, [sound, stopBgm]);

  // --- Actions ---

  // Pick a session preset — updates timer + sound directly in the handler
  // (avoids the set-state-in-effect pattern).
  const pickSession = (t: SessionType) => {
    setSessionType(t);
    if (!running) {
      setSecondsLeft(PRESETS[t].minutes * 60);
      setCustomMin(PRESETS[t].minutes);
      setSound(PRESETS[t].sound);
    }
  };

  // --- Effects ---

  // Countdown
  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          stopBgm();
          toast({
            title: "Session complete! 🌸",
            description: "Great job. Take a deep breath.",
          });
          playChime();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, stopBgm, playChime, toast]);

  // Restart BGM when sound changes
  useEffect(() => {
    if (bgmOn) {
      stopBgm();
      startBgm();
    }
  }, [sound, bgmOn, stopBgm, startBgm]);

  // Cleanup on unmount
  useEffect(() => () => stopBgm(), [stopBgm]);

  // --- Actions ---

  const toggleBgm = () => {
    if (bgmOn) {
      stopBgm();
      setBgmOn(false);
    } else {
      startBgm();
      setBgmOn(true);
    }
  };

  const start = () => {
    setSecondsLeft(customMin * 60);
    setRunning(true);
    if (bgmOn) startBgm();
  };
  const pause = () => setRunning(false);
  const reset = () => {
    setRunning(false);
    setSecondsLeft(customMin * 60);
    stopBgm();
    setBgmOn(false);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const total = customMin * 60;
  const progress = total > 0 ? (1 - secondsLeft / total) * 100 : 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Session presets */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(Object.keys(PRESETS) as SessionType[]).map((t) => (
          <button
            key={t}
            onClick={() => pickSession(t)}
            className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-xs font-semibold transition-all hover:scale-105 ${
              sessionType === t
                ? "border-primary bg-primary/10"
                : "border-primary/15 bg-card"
            }`}
          >
            <span className="text-2xl">{PRESETS[t].emoji}</span>
            <span>{PRESETS[t].label}</span>
            <span className="text-[10px] text-muted-foreground">
              {PRESETS[t].minutes} min
            </span>
          </button>
        ))}
      </div>

      {/* Circular timer */}
      <div className="relative mx-auto h-48 w-48">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-muted opacity-30"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            className="text-primary"
            strokeDasharray={`${2 * Math.PI * 45}`}
            animate={{
              strokeDashoffset: `${2 * Math.PI * 45 * (1 - progress / 100)}`,
            }}
            transition={{ duration: 0.5 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.div
            key={mins + ":" + secs}
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="text-4xl font-black tabular-nums"
          >
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </motion.div>
          <p className="text-xs text-muted-foreground">
            {PRESETS[sessionType].label}
          </p>
        </div>
      </div>

      {/* Custom minutes */}
      <div className="flex items-center justify-center gap-2 text-sm">
        <Pencil className="h-3 w-3 text-muted-foreground" />
        <span className="text-muted-foreground">Custom:</span>
        <input
          type="number"
          min={1}
          max={180}
          value={customMin}
          onChange={(e) => setCustomMin(Number(e.target.value) || 1)}
          disabled={running}
          className="w-16 rounded-full border border-primary/20 bg-background px-2 py-1 text-center text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <span className="text-muted-foreground">min</span>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap justify-center gap-2">
        {!running ? (
          <Button
            onClick={start}
            size="lg"
            className="rounded-full px-6 shadow-lg"
          >
            <Play className="mr-2 h-5 w-5" /> Start
          </Button>
        ) : (
          <Button
            onClick={pause}
            size="lg"
            variant="secondary"
            className="rounded-full px-6 shadow-lg"
          >
            <Pause className="mr-2 h-5 w-5" /> Pause
          </Button>
        )}
        <Button
          onClick={reset}
          size="lg"
          variant="outline"
          className="rounded-full px-6"
        >
          <RotateCcw className="mr-2 h-5 w-5" /> Reset
        </Button>
        <Button
          onClick={toggleBgm}
          size="lg"
          variant={bgmOn ? "default" : "outline"}
          className="rounded-full px-6"
        >
          {bgmOn ? (
            <Volume2 className="mr-2 h-5 w-5" />
          ) : (
            <VolumeX className="mr-2 h-5 w-5" />
          )}
          {bgmOn ? "BGM on" : "BGM off"}
        </Button>
      </div>

      {/* Sound picker */}
      <div className="flex flex-wrap justify-center gap-1.5">
        {(Object.keys(SOUND_LABELS) as Sound[]).map((s) => (
          <button
            key={s}
            onClick={() => setSound(s)}
            disabled={!bgmOn && s !== "none"}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
              sound === s
                ? "border-primary bg-primary text-primary-foreground"
                : "border-primary/20 bg-card hover:bg-secondary"
            } ${!bgmOn && s !== "none" ? "opacity-40" : ""}`}
          >
            {SOUND_LABELS[s]}
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        All sounds are synthesized live in your browser — no audio files, fully
        offline.
      </p>
    </div>
  );
}
