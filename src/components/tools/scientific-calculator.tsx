"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Delete } from "lucide-react";

// A scientific calculator with original styling — functionality inspired by
// standard scientific calculators (no proprietary branding or design copied).
type AngleMode = "DEG" | "RAD";

// Module-level calc button component (avoid recreating during render).
function CalcButton({
  children,
  onClick,
  variant = "default",
  className = "",
  span = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "outline" | "secondary" | "ghost";
  className?: string;
  span?: boolean;
}) {
  return (
    <Button
      onClick={onClick}
      variant={variant}
      className={`h-12 rounded-xl text-sm font-semibold shadow-sm transition-all hover:scale-105 active:scale-95 ${
        span ? "col-span-2" : ""
      } ${className}`}
    >
      {children}
    </Button>
  );
}

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  if (n > 170) return Infinity;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function toRadians(deg: number) {
  return (deg * Math.PI) / 180;
}
function toDegrees(rad: number) {
  return (rad * 180) / Math.PI;
}

export function ScientificCalculator() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("0");
  const [angleMode, setAngleMode] = useState<AngleMode>("DEG");
  const [history, setHistory] = useState<string[]>([]);
  const [isSecond, setIsSecond] = useState(false);

  const append = (s: string) => setExpr((e) => e + s);

  const clearAll = () => {
    setExpr("");
    setResult("0");
  };

  const backspace = () => setExpr((e) => e.slice(0, -1));

  const evaluate = useCallback(() => {
    if (!expr.trim()) return;
    try {
      let s = expr;
      // Replace display symbols with JS-evaluable equivalents
      s = s
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/−/g, "-")
        .replace(/π/g, String(Math.PI))
        .replace(/(?<![a-zA-Z])e(?![a-zA-Z])/g, String(Math.E))
        .replace(/√\(/g, "Math.sqrt(")
        .replace(/∛\(/g, "Math.cbrt(")
        .replace(/log\(/g, "Math.log10(")
        .replace(/ln\(/g, "Math.log(")
        .replace(/exp\(/g, "Math.exp(")
        .replace(/abs\(/g, "Math.abs(")
        .replace(/(\d+)\^(\d+|\([^)]*\))/g, "Math.pow($1,$2)")
        .replace(/(\d+)!/g, "factorial($1)");

      // Trig functions — convert angles if in DEG mode
      if (angleMode === "DEG") {
        s = s
          .replace(/sin\(/g, "Math.sin(toRadians(")
          .replace(/cos\(/g, "Math.cos(toRadians(")
          .replace(/tan\(/g, "Math.tan(toRadians(");
        // need to close extra paren — heuristic: append closing paren count
        const opens = (s.match(/toRadians\(/g) || []).length;
        s = s + ")".repeat(opens);
      } else {
        s = s
          .replace(/sin\(/g, "Math.sin(")
          .replace(/cos\(/g, "Math.cos(")
          .replace(/tan\(/g, "Math.tan(");
      }

      if (isSecond) {
        // Inverse trig
        s = s
          .replace(/Math\.sin\(toRadians\((.*?)\)\)/g, "toDegrees(Math.asin($1))")
          .replace(/Math\.cos\(toRadians\((.*?)\)\)/g, "toDegrees(Math.acos($1))")
          .replace(/Math\.tan\(toRadians\((.*?)\)\)/g, "toDegrees(Math.atan($1))")
          .replace(/Math\.sin\((.*?)\)/g, "Math.asin($1)")
          .replace(/Math\.cos\((.*?)\)/g, "Math.acos($1)")
          .replace(/Math\.tan\((.*?)\)/g, "Math.atan($1)");
      }

       
      const fn = new Function(
        "factorial",
        "toRadians",
        "toDegrees",
        `return (${s});`,
      );
      const r = fn(factorial, toRadians, toDegrees);
      const formatted =
        typeof r === "number" && isFinite(r)
          ? Math.abs(r) < 1e-10
            ? "0"
            : String(Math.round(r * 1e10) / 1e10)
          : r === Infinity
            ? "Infinity"
            : "Error";
      setResult(formatted);
      setHistory((h) => [`${expr} = ${formatted}`, ...h].slice(0, 8));
    } catch {
      setResult("Error");
    }
  }, [expr, angleMode, isSecond]);

  // Keyboard support
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if (/[0-9.+\-*/()]/.test(k)) {
        e.preventDefault();
        const mapped = k === "*" ? "×" : k === "/" ? "÷" : k === "-" ? "−" : k;
        append(mapped);
      } else if (k === "Enter" || k === "=") {
        e.preventDefault();
        evaluate();
      } else if (k === "Backspace") {
        e.preventDefault();
        backspace();
      } else if (k === "Escape") {
        e.preventDefault();
        clearAll();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expr, angleMode, isSecond]);

  return (
    <div className="flex flex-col gap-3">
      {/* Display */}
      <div className="rounded-2xl border-4 border-primary/20 bg-gradient-to-br from-slate-900 to-slate-800 p-4 text-right shadow-inner">
        <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
          <span className="flex gap-1">
            <span
              className={
                angleMode === "DEG" ? "text-green-400" : "text-slate-500"
              }
            >
              DEG
            </span>
            <span
              className={
                angleMode === "RAD" ? "text-green-400" : "text-slate-500"
              }
            >
              RAD
            </span>
          </span>
          <span
            className={
              isSecond ? "text-amber-400" : "text-slate-600"
            }
          >
            2ND
          </span>
        </div>
        <div className="mt-1 min-h-7 break-all font-mono text-sm text-slate-300">
          {expr || " "}
        </div>
        <motion.div
          key={result}
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          className="mt-1 break-all font-mono text-3xl font-bold text-white"
        >
          {result}
        </motion.div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="max-h-16 overflow-y-auto rounded-xl bg-muted/50 p-2 text-xs text-muted-foreground">
          {history.map((h, i) => (
            <div key={i} className="truncate font-mono">
              {h}
            </div>
          ))}
        </div>
      )}

      {/* Scientific row */}
      <div className="grid grid-cols-5 gap-1.5">
        <CalcButton variant="outline" onClick={() => setAngleMode((m) => (m === "DEG" ? "RAD" : "DEG"))}>
          {angleMode === "DEG" ? "DEG" : "RAD"}
        </CalcButton>
        <CalcButton
          variant="outline"
          onClick={() => setIsSecond((s) => !s)}
          className={isSecond ? "bg-amber-200" : ""}
        >
          2nd
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append(isSecond ? "asin(" : "sin(")}>
          {isSecond ? "sin⁻¹" : "sin"}
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append(isSecond ? "acos(" : "cos(")}>
          {isSecond ? "cos⁻¹" : "cos"}
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append(isSecond ? "atan(" : "tan(")}>
          {isSecond ? "tan⁻¹" : "tan"}
        </CalcButton>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        <CalcButton variant="outline" onClick={() => append("log(")}>
          log
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("ln(")}>
          ln
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("√(")}>
          √
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("^")}>
          xʸ
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("!")}>
          x!
        </CalcButton>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        <CalcButton variant="outline" onClick={() => append("π")}>
          π
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("e")}>
          e
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("abs(")}>
          |x|
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("exp(")}>
          eˣ
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("(")}>
          (
        </CalcButton>
      </div>

      {/* Numeric pad */}
      <div className="grid grid-cols-5 gap-1.5">
        <CalcButton variant="secondary" onClick={() => append("7")}>
          7
        </CalcButton>
        <CalcButton variant="secondary" onClick={() => append("8")}>
          8
        </CalcButton>
        <CalcButton variant="secondary" onClick={() => append("9")}>
          9
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("÷")}>
          ÷
        </CalcButton>
        <CalcButton variant="outline" onClick={backspace}>
          <Delete className="h-4 w-4" />
        </CalcButton>

        <CalcButton variant="secondary" onClick={() => append("4")}>
          4
        </CalcButton>
        <CalcButton variant="secondary" onClick={() => append("5")}>
          5
        </CalcButton>
        <CalcButton variant="secondary" onClick={() => append("6")}>
          6
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("×")}>
          ×
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append(")")}>
          )
        </CalcButton>

        <CalcButton variant="secondary" onClick={() => append("1")}>
          1
        </CalcButton>
        <CalcButton variant="secondary" onClick={() => append("2")}>
          2
        </CalcButton>
        <CalcButton variant="secondary" onClick={() => append("3")}>
          3
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("−")}>
          −
        </CalcButton>
        <CalcButton
          variant="outline"
          onClick={clearAll}
          className="bg-red-100 text-red-700 hover:bg-red-200"
        >
          AC
        </CalcButton>

        <CalcButton variant="secondary" onClick={() => append("0")} span>
          0
        </CalcButton>
        <CalcButton variant="secondary" onClick={() => append(".")}>
          .
        </CalcButton>
        <CalcButton variant="outline" onClick={() => append("+")}>
          +
        </CalcButton>
        <CalcButton
          onClick={evaluate}
          className="bg-green-500 text-white hover:bg-green-600"
        >
          =
        </CalcButton>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Tip: full keyboard supported. Enter = evaluate, Esc = clear, Backspace
        = delete.
      </p>
    </div>
  );
}
