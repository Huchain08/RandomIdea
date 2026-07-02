"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Trash2,
  Plus,
  Image as ImageIcon,
  Pencil,
  List,
  Table as TableIcon,
  Type,
  Download,
  Eraser,
  X,
  Check,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocalStorage } from "@/hooks/use-local-storage";

type Block =
  | {
      id: string;
      type: "text";
      content: string;
    }
  | {
      id: string;
      type: "bullet";
      content: string;
    }
  | {
      id: string;
      type: "image";
      content: string; // data URL
      caption: string;
    }
  | {
      id: string;
      type: "drawing";
      content: string; // data URL
    }
  | {
      id: string;
      type: "table";
      headers: string[];
      rows: string[][];
    };

const STORAGE_KEY = "ydky-notes";

const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

interface NotesState {
  title: string;
  blocks: Block[];
}

const DEFAULT_NOTES: NotesState = {
  title: "My Note",
  blocks: [{ id: uid(), type: "text", content: "Welcome to your note! ✨" }],
};

export function NotesTool() {
  const [notesState, setNotesState] = useLocalStorage<NotesState>(
    STORAGE_KEY,
    DEFAULT_NOTES,
  );
  const title = notesState.title;
  const blocks = notesState.blocks;
  const setTitle = (t: string) =>
    setNotesState((s) => ({ ...s, title: t }));
  const setBlocks = (
    b: Block[] | ((prev: Block[]) => Block[]),
  ) =>
    setNotesState((s) => ({
      ...s,
      blocks: typeof b === "function" ? b(s.blocks) : b,
    }));
  const [drawingFor, setDrawingFor] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const addText = () =>
    setBlocks((b) => [...b, { id: uid(), type: "text", content: "" }]);
  const addBullet = () =>
    setBlocks((b) => [...b, { id: uid(), type: "bullet", content: "" }]);
  const addTable = () =>
    setBlocks((b) => [
      ...b,
      {
        id: uid(),
        type: "table",
        headers: ["Column 1", "Column 2", "Column 3"],
        rows: [
          ["", "", ""],
          ["", "", ""],
        ],
      },
    ]);
  const addDrawing = () =>
    setBlocks((b) => [...b, { id: uid(), type: "drawing", content: "" }]);

  const onUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Please pick an image file", variant: "destructive" });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast({
        title: "Image too large (max 4MB)",
        variant: "destructive",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setBlocks((b) => [
        ...b,
        {
          id: uid(),
          type: "image",
          content: reader.result as string,
          caption: "",
        },
      ]);
      toast({ title: "Image added! 🖼️" });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updateBlock = (id: string, patch: Partial<Block>) =>
    setBlocks((b) =>
      b.map((block) =>
        block.id === id ? ({ ...block, ...patch } as Block) : block,
      ),
    );

  const removeBlock = (id: string) =>
    setBlocks((b) => b.filter((block) => block.id !== id));

  const clearAll = () => {
    setNotesState({
      title: "My Note",
      blocks: [{ id: uid(), type: "text", content: "" }],
    });
    toast({ title: "Note cleared! 🧹" });
  };

  const exportNote = () => {
    let md = `# ${title}\n\n`;
    for (const b of blocks) {
      if (b.type === "text") md += `${b.content}\n\n`;
      else if (b.type === "bullet") md += `- ${b.content}\n`;
      else if (b.type === "image") md += `![${b.caption}](${b.content})\n\n`;
      else if (b.type === "drawing") md += `![drawing](${b.content})\n\n`;
      else if (b.type === "table") {
        md += `| ${b.headers.join(" | ")} |\n`;
        md += `| ${b.headers.map(() => "---").join(" | ")} |\n`;
        for (const row of b.rows) md += `| ${row.join(" | ")} |\n`;
        md += "\n";
      }
    }
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9-_]+/gi, "_")}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Note exported as Markdown! 📄" });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Toolbar */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-1.5 rounded-2xl border-2 border-primary/15 bg-card/95 p-2 shadow-sm backdrop-blur">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-8 flex-1 rounded-full border-0 bg-transparent text-sm font-bold focus-visible:ring-0"
          placeholder="Note title..."
        />
        <div className="flex flex-wrap gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={addText}
            className="h-8 rounded-full px-2 text-xs"
          >
            <Type className="mr-1 h-3 w-3" /> Text
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={addBullet}
            className="h-8 rounded-full px-2 text-xs"
          >
            <List className="mr-1 h-3 w-3" /> Bullet
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="h-8 rounded-full px-2 text-xs"
          >
            <ImageIcon className="mr-1 h-3 w-3" /> Image
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={addDrawing}
            className="h-8 rounded-full px-2 text-xs"
          >
            <Pencil className="mr-1 h-3 w-3" /> Draw
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={addTable}
            className="h-8 rounded-full px-2 text-xs"
          >
            <TableIcon className="mr-1 h-3 w-3" /> Table
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={exportNote}
            className="h-8 rounded-full px-2 text-xs"
          >
            <Download className="mr-1 h-3 w-3" /> Export
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={clearAll}
            className="h-8 rounded-full border-red-300 px-2 text-xs text-red-600 hover:bg-red-50"
          >
            <Eraser className="mr-1 h-3 w-3" /> Clear
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={onUploadImage}
          className="hidden"
        />
      </div>

      {/* Blocks */}
      <div className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {blocks.map((block) => (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="group relative rounded-2xl border-2 border-primary/10 bg-card p-3 shadow-sm transition-all hover:border-primary/25"
            >
              <Button
                size="sm"
                variant="ghost"
                onClick={() => removeBlock(block.id)}
                className="absolute right-2 top-2 h-7 w-7 rounded-full p-0 text-destructive opacity-0 transition-opacity group-hover:opacity-100"
                aria-label="Remove block"
              >
                <X className="h-3.5 w-3.5" />
              </Button>

              {block.type === "text" && (
                <Textarea
                  value={block.content}
                  onChange={(e) =>
                    updateBlock(block.id, { content: e.target.value })
                  }
                  placeholder="Write something..."
                  className="min-h-[60px] resize-y border-0 p-0 focus-visible:ring-0"
                />
              )}

              {block.type === "bullet" && (
                <div className="flex items-start gap-2">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <Textarea
                    value={block.content}
                    onChange={(e) =>
                      updateBlock(block.id, { content: e.target.value })
                    }
                    placeholder="List item..."
                    className="min-h-[40px] resize-y border-0 p-0 focus-visible:ring-0"
                  />
                </div>
              )}

              {block.type === "image" && (
                <div className="flex flex-col gap-2">
                  { }
                  <img
                    src={block.content}
                    alt={block.caption || "note image"}
                    className="max-h-64 w-full rounded-xl object-contain"
                  />
                  <Input
                    value={block.caption}
                    onChange={(e) =>
                      updateBlock(block.id, { caption: e.target.value })
                    }
                    placeholder="Add a caption..."
                    className="h-8 text-xs"
                  />
                </div>
              )}

              {block.type === "drawing" && (
                <div className="flex flex-col gap-2">
                  {block.content ? (
                    <div className="relative">
                      { }
                      <img
                        src={block.content}
                        alt="drawing"
                        className="w-full rounded-xl border-2 border-primary/15 bg-white"
                      />
                      <div className="mt-2 flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDrawingFor(block.id)}
                          className="h-7 rounded-full text-xs"
                        >
                          <Pencil className="mr-1 h-3 w-3" /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            updateBlock(block.id, { content: "" })
                          }
                          className="h-7 rounded-full text-xs"
                        >
                          <Eraser className="mr-1 h-3 w-3" /> Erase
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => setDrawingFor(block.id)}
                      className="h-20 w-full rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 text-primary"
                      variant="ghost"
                    >
                      <Pencil className="mr-2 h-5 w-5" /> Open drawing canvas
                    </Button>
                  )}
                </div>
              )}

              {block.type === "table" && (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr>
                        {block.headers.map((h, i) => (
                          <th
                            key={i}
                            className="border-2 border-primary/15 bg-primary/5 p-1"
                          >
                            <input
                              value={h}
                              onChange={(e) => {
                                const headers = [...block.headers];
                                headers[i] = e.target.value;
                                updateBlock(block.id, { headers });
                              }}
                              className="w-full bg-transparent text-center text-xs font-bold focus:outline-none"
                            />
                          </th>
                        ))}
                        <th className="w-8 border-2 border-transparent p-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              updateBlock(block.id, {
                                headers: [...block.headers, "New"],
                              })
                            }
                            className="h-6 w-6 rounded-full p-0"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className="border-2 border-primary/10 p-1"
                            >
                              <input
                                value={cell}
                                onChange={(e) => {
                                  const rows = block.rows.map((r) => [...r]);
                                  rows[ri][ci] = e.target.value;
                                  updateBlock(block.id, { rows });
                                }}
                                className="w-full bg-transparent text-xs focus:outline-none"
                              />
                            </td>
                          ))}
                          <td className="border-2 border-transparent p-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                updateBlock(block.id, {
                                  rows: block.rows.filter(
                                    (_, idx) => idx !== ri,
                                  ),
                                })
                              }
                              className="h-6 w-6 rounded-full p-0 text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateBlock(block.id, {
                        rows: [
                          ...block.rows,
                          block.headers.map(() => ""),
                        ],
                      })
                    }
                    className="mt-1 h-7 rounded-full text-xs"
                  >
                    <Plus className="mr-1 h-3 w-3" /> Add row
                  </Button>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Drawing modal */}
      <AnimatePresence>
        {drawingFor && (
          <DrawingModal
            blockId={drawingFor}
            initialData={
              blocks.find((b) => b.id === drawingFor)?.type === "drawing"
                ? (blocks.find((b) => b.id === drawingFor) as any).content
                : ""
            }
            onClose={() => setDrawingFor(null)}
            onSave={(dataUrl) => {
              updateBlock(drawingFor, { content: dataUrl });
              setDrawingFor(null);
              toast({ title: "Drawing saved! ✏️" });
            }}
          />
        )}
      </AnimatePresence>

      {blocks.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-primary/20 p-8 text-center text-sm text-muted-foreground">
          <Type className="mx-auto mb-2 h-10 w-10 opacity-40" />
          Your note is empty. Add text, bullets, images, drawings, or tables
          using the toolbar above.
        </div>
      )}
    </div>
  );
}

function DrawingModal({
  blockId,
  initialData,
  onClose,
  onSave,
}: {
  blockId: string;
  initialData: string;
  onClose: () => void;
  onSave: (dataUrl: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [color, setColor] = useState("#ec4899");
  const [size, setSize] = useState(4);
  const [eraser, setEraser] = useState(false);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (initialData) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      img.src = initialData;
    }
     
  }, [blockId]);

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
    ctx.lineWidth = eraser ? size * 4 : size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.current!.x, last.current!.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };
  const end = () => {
    drawing.current = false;
    last.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const COLORS = [
    "#ec4899",
    "#f43f5e",
    "#f97316",
    "#eab308",
    "#22c55e",
    "#06b6d4",
    "#3b82f6",
    "#8b5cf6",
    "#000000",
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="w-full max-w-lg rounded-3xl bg-card p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <Pencil className="h-5 w-5 text-primary" /> Drawing Canvas
          </h3>
          <Button
            size="sm"
            variant="ghost"
            onClick={onClose}
            className="h-8 w-8 rounded-full p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => {
                setColor(c);
                setEraser(false);
              }}
              className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                color === c && !eraser
                  ? "border-primary scale-110"
                  : "border-white shadow"
              }`}
              style={{ background: c }}
              aria-label={`Color ${c}`}
            />
          ))}
          <div className="mx-1 h-6 w-px bg-border" />
          <Button
            size="sm"
            variant={eraser ? "default" : "outline"}
            onClick={() => setEraser(!eraser)}
            className="h-7 rounded-full px-2 text-xs"
          >
            <Eraser className="mr-1 h-3 w-3" /> Eraser
          </Button>
          <input
            type="range"
            min={1}
            max={20}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="h-1 w-20 accent-primary"
            aria-label="Brush size"
          />
          <Button
            size="sm"
            variant="outline"
            onClick={clearCanvas}
            className="ml-auto h-7 rounded-full px-2 text-xs"
          >
            <Trash2 className="mr-1 h-3 w-3" /> Clear
          </Button>
        </div>

        <canvas
          ref={canvasRef}
          width={800}
          height={500}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
          className="w-full touch-none rounded-2xl border-2 border-primary/15 bg-white"
          style={{ aspectRatio: "8 / 5" }}
        />

        <div className="mt-3 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} className="rounded-full">
            Cancel
          </Button>
          <Button
            onClick={() => onSave(canvasRef.current!.toDataURL("image/png"))}
            className="rounded-full"
          >
            <Check className="mr-2 h-4 w-4" /> Save drawing
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
