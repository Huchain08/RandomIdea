"use client";

import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Eraser,
  Trash2,
  Download,
  Pencil,
  Undo2,
  Palette,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function DrawZone() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState("#ec4899");
  const [size, setSize] = useState(5);
  const [eraser, setEraser] = useState(false);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const history = useRef<ImageData[]>([]);
  const { toast } = useToast();

  const saveSnapshot = () => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    history.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (history.current.length > 30) history.current.shift();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveSnapshot();
  }, []);

  const undo = () => {
    if (history.current.length < 2) return;
    history.current.pop();
    const lastSnap = history.current[history.current.length - 1];
    canvasRef.current!.getContext("2d")!.putImageData(lastSnap, 0, 0);
  };

  const pos = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x:
        ((e.clientX - rect.left) / rect.width) *
        canvasRef.current!.width,
      y:
        ((e.clientY - rect.top) / rect.height) *
        canvasRef.current!.height,
    };
  };

  const start = (e: React.PointerEvent) => {
    drawing.current = true;
    last.current = pos(e);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current!.getContext("2d")!;
    const p = pos(e);
    ctx.strokeStyle = eraser ? "#ffffff" : color;
    ctx.lineWidth = eraser ? size * 5 : size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.current!.x, last.current!.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };
  const end = () => {
    if (drawing.current) saveSnapshot();
    drawing.current = false;
    last.current = null;
  };

  const clear = () => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveSnapshot();
    toast({ title: "Canvas cleared! 🧹" });
  };

  const download = () => {
    const link = document.createElement("a");
    link.download = `drawing-${Date.now()}.png`;
    link.href = canvasRef.current!.toDataURL("image/png");
    link.click();
    toast({ title: "Drawing downloaded! 📥" });
  };

  const COLORS = [
    "#ec4899",
    "#ef4444",
    "#f97316",
    "#eab308",
    "#22c55e",
    "#06b6d4",
    "#3b82f6",
    "#8b5cf6",
    "#000000",
    "#ffffff",
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-muted/50 p-2">
        <Palette className="ml-1 h-4 w-4 text-muted-foreground" />
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() => {
              setColor(c);
              setEraser(false);
            }}
            className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
              color === c && !eraser
                ? "border-primary scale-110 ring-2 ring-primary/30"
                : "border-white shadow"
            }`}
            style={{ background: c }}
            aria-label={`Color ${c}`}
          />
        ))}
        <div className="mx-1 h-6 w-px bg-border" />
        <label className="flex items-center gap-1 text-xs">
          <span className="text-muted-foreground">Size</span>
          <input
            type="range"
            min={1}
            max={30}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="h-1 w-20 accent-primary"
          />
        </label>
        <Button
          size="sm"
          variant={eraser ? "default" : "outline"}
          onClick={() => setEraser(!eraser)}
          className="h-8 rounded-full px-3 text-xs"
        >
          <Eraser className="mr-1 h-3 w-3" /> Eraser
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={undo}
          className="h-8 rounded-full px-3 text-xs"
        >
          <Undo2 className="mr-1 h-3 w-3" /> Undo
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={clear}
          className="h-8 rounded-full border-red-300 px-3 text-xs text-red-600 hover:bg-red-50"
        >
          <Trash2 className="mr-1 h-3 w-3" /> Clear
        </Button>
        <Button
          size="sm"
          onClick={download}
          className="h-8 rounded-full px-3 text-xs"
        >
          <Download className="mr-1 h-3 w-3" /> Save
        </Button>
      </div>

      <canvas
        ref={canvasRef}
        width={1000}
        height={600}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerLeave={end}
        className="w-full touch-none rounded-2xl border-2 border-primary/20 bg-white shadow-inner"
        style={{ aspectRatio: "5 / 3", cursor: eraser ? "cell" : "crosshair" }}
      />
      <p className="text-center text-xs text-muted-foreground">
        <Pencil className="mr-1 inline h-3 w-3" />
        Draw with mouse, finger, or stylus. Up to 30 undos supported.
      </p>
    </div>
  );
}
