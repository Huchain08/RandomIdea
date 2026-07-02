"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";

// Factual periodic table data (public domain scientific facts).
// Each entry: atomic number, symbol, name, atomic mass, category, group, period.
interface Element {
  num: number;
  sym: string;
  name: string;
  mass: string;
  cat: string;
  group: number;
  period: number;
}

const CATEGORIES: Record<string, { label: string; bg: string; text: string }> =
  {
    alkali: {
      label: "Alkali metal",
      bg: "bg-rose-100",
      text: "text-rose-800",
    },
    alkaline: {
      label: "Alkaline earth",
      bg: "bg-orange-100",
      text: "text-orange-800",
    },
    transition: {
      label: "Transition metal",
      bg: "bg-amber-100",
      text: "text-amber-800",
    },
    post: {
      label: "Post-transition",
      bg: "bg-lime-100",
      text: "text-lime-800",
    },
    metalloid: {
      label: "Metalloid",
      bg: "bg-emerald-100",
      text: "text-emerald-800",
    },
    nonmetal: {
      label: "Nonmetal",
      bg: "bg-cyan-100",
      text: "text-cyan-800",
    },
    halogen: {
      label: "Halogen",
      bg: "bg-sky-100",
      text: "text-sky-800",
    },
    noble: {
      label: "Noble gas",
      bg: "bg-violet-100",
      text: "text-violet-800",
    },
    lanthanide: {
      label: "Lanthanide",
      bg: "bg-pink-100",
      text: "text-pink-800",
    },
    actinide: {
      label: "Actinide",
      bg: "bg-fuchsia-100",
      text: "text-fuchsia-800",
    },
    unknown: {
      label: "Unknown",
      bg: "bg-slate-100",
      text: "text-slate-800",
    },
  };

const ELEMENTS: Element[] = [
  { num: 1, sym: "H", name: "Hydrogen", mass: "1.008", cat: "nonmetal", group: 1, period: 1 },
  { num: 2, sym: "He", name: "Helium", mass: "4.003", cat: "noble", group: 18, period: 1 },
  { num: 3, sym: "Li", name: "Lithium", mass: "6.94", cat: "alkali", group: 1, period: 2 },
  { num: 4, sym: "Be", name: "Beryllium", mass: "9.012", cat: "alkaline", group: 2, period: 2 },
  { num: 5, sym: "B", name: "Boron", mass: "10.81", cat: "metalloid", group: 13, period: 2 },
  { num: 6, sym: "C", name: "Carbon", mass: "12.01", cat: "nonmetal", group: 14, period: 2 },
  { num: 7, sym: "N", name: "Nitrogen", mass: "14.01", cat: "nonmetal", group: 15, period: 2 },
  { num: 8, sym: "O", name: "Oxygen", mass: "16.00", cat: "nonmetal", group: 16, period: 2 },
  { num: 9, sym: "F", name: "Fluorine", mass: "19.00", cat: "halogen", group: 17, period: 2 },
  { num: 10, sym: "Ne", name: "Neon", mass: "20.18", cat: "noble", group: 18, period: 2 },
  { num: 11, sym: "Na", name: "Sodium", mass: "22.99", cat: "alkali", group: 1, period: 3 },
  { num: 12, sym: "Mg", name: "Magnesium", mass: "24.31", cat: "alkaline", group: 2, period: 3 },
  { num: 13, sym: "Al", name: "Aluminium", mass: "26.98", cat: "post", group: 13, period: 3 },
  { num: 14, sym: "Si", name: "Silicon", mass: "28.09", cat: "metalloid", group: 14, period: 3 },
  { num: 15, sym: "P", name: "Phosphorus", mass: "30.97", cat: "nonmetal", group: 15, period: 3 },
  { num: 16, sym: "S", name: "Sulfur", mass: "32.07", cat: "nonmetal", group: 16, period: 3 },
  { num: 17, sym: "Cl", name: "Chlorine", mass: "35.45", cat: "halogen", group: 17, period: 3 },
  { num: 18, sym: "Ar", name: "Argon", mass: "39.95", cat: "noble", group: 18, period: 3 },
  { num: 19, sym: "K", name: "Potassium", mass: "39.10", cat: "alkali", group: 1, period: 4 },
  { num: 20, sym: "Ca", name: "Calcium", mass: "40.08", cat: "alkaline", group: 2, period: 4 },
  { num: 21, sym: "Sc", name: "Scandium", mass: "44.96", cat: "transition", group: 3, period: 4 },
  { num: 22, sym: "Ti", name: "Titanium", mass: "47.87", cat: "transition", group: 4, period: 4 },
  { num: 23, sym: "V", name: "Vanadium", mass: "50.94", cat: "transition", group: 5, period: 4 },
  { num: 24, sym: "Cr", name: "Chromium", mass: "52.00", cat: "transition", group: 6, period: 4 },
  { num: 25, sym: "Mn", name: "Manganese", mass: "54.94", cat: "transition", group: 7, period: 4 },
  { num: 26, sym: "Fe", name: "Iron", mass: "55.85", cat: "transition", group: 8, period: 4 },
  { num: 27, sym: "Co", name: "Cobalt", mass: "58.93", cat: "transition", group: 9, period: 4 },
  { num: 28, sym: "Ni", name: "Nickel", mass: "58.69", cat: "transition", group: 10, period: 4 },
  { num: 29, sym: "Cu", name: "Copper", mass: "63.55", cat: "transition", group: 11, period: 4 },
  { num: 30, sym: "Zn", name: "Zinc", mass: "65.38", cat: "transition", group: 12, period: 4 },
  { num: 31, sym: "Ga", name: "Gallium", mass: "69.72", cat: "post", group: 13, period: 4 },
  { num: 32, sym: "Ge", name: "Germanium", mass: "72.63", cat: "metalloid", group: 14, period: 4 },
  { num: 33, sym: "As", name: "Arsenic", mass: "74.92", cat: "metalloid", group: 15, period: 4 },
  { num: 34, sym: "Se", name: "Selenium", mass: "78.97", cat: "nonmetal", group: 16, period: 4 },
  { num: 35, sym: "Br", name: "Bromine", mass: "79.90", cat: "halogen", group: 17, period: 4 },
  { num: 36, sym: "Kr", name: "Krypton", mass: "83.80", cat: "noble", group: 18, period: 4 },
  { num: 37, sym: "Rb", name: "Rubidium", mass: "85.47", cat: "alkali", group: 1, period: 5 },
  { num: 38, sym: "Sr", name: "Strontium", mass: "87.62", cat: "alkaline", group: 2, period: 5 },
  { num: 39, sym: "Y", name: "Yttrium", mass: "88.91", cat: "transition", group: 3, period: 5 },
  { num: 40, sym: "Zr", name: "Zirconium", mass: "91.22", cat: "transition", group: 4, period: 5 },
  { num: 41, sym: "Nb", name: "Niobium", mass: "92.91", cat: "transition", group: 5, period: 5 },
  { num: 42, sym: "Mo", name: "Molybdenum", mass: "95.95", cat: "transition", group: 6, period: 5 },
  { num: 43, sym: "Tc", name: "Technetium", mass: "98", cat: "transition", group: 7, period: 5 },
  { num: 44, sym: "Ru", name: "Ruthenium", mass: "101.07", cat: "transition", group: 8, period: 5 },
  { num: 45, sym: "Rh", name: "Rhodium", mass: "102.91", cat: "transition", group: 9, period: 5 },
  { num: 46, sym: "Pd", name: "Palladium", mass: "106.42", cat: "transition", group: 10, period: 5 },
  { num: 47, sym: "Ag", name: "Silver", mass: "107.87", cat: "transition", group: 11, period: 5 },
  { num: 48, sym: "Cd", name: "Cadmium", mass: "112.41", cat: "transition", group: 12, period: 5 },
  { num: 49, sym: "In", name: "Indium", mass: "114.82", cat: "post", group: 13, period: 5 },
  { num: 50, sym: "Sn", name: "Tin", mass: "118.71", cat: "post", group: 14, period: 5 },
  { num: 51, sym: "Sb", name: "Antimony", mass: "121.76", cat: "metalloid", group: 15, period: 5 },
  { num: 52, sym: "Te", name: "Tellurium", mass: "127.60", cat: "metalloid", group: 16, period: 5 },
  { num: 53, sym: "I", name: "Iodine", mass: "126.90", cat: "halogen", group: 17, period: 5 },
  { num: 54, sym: "Xe", name: "Xenon", mass: "131.29", cat: "noble", group: 18, period: 5 },
  { num: 55, sym: "Cs", name: "Caesium", mass: "132.91", cat: "alkali", group: 1, period: 6 },
  { num: 56, sym: "Ba", name: "Barium", mass: "137.33", cat: "alkaline", group: 2, period: 6 },
  { num: 57, sym: "La", name: "Lanthanum", mass: "138.91", cat: "lanthanide", group: 3, period: 6 },
  { num: 58, sym: "Ce", name: "Cerium", mass: "140.12", cat: "lanthanide", group: 3, period: 6 },
  { num: 59, sym: "Pr", name: "Praseodymium", mass: "140.91", cat: "lanthanide", group: 3, period: 6 },
  { num: 60, sym: "Nd", name: "Neodymium", mass: "144.24", cat: "lanthanide", group: 3, period: 6 },
  { num: 61, sym: "Pm", name: "Promethium", mass: "145", cat: "lanthanide", group: 3, period: 6 },
  { num: 62, sym: "Sm", name: "Samarium", mass: "150.36", cat: "lanthanide", group: 3, period: 6 },
  { num: 63, sym: "Eu", name: "Europium", mass: "151.96", cat: "lanthanide", group: 3, period: 6 },
  { num: 64, sym: "Gd", name: "Gadolinium", mass: "157.25", cat: "lanthanide", group: 3, period: 6 },
  { num: 65, sym: "Tb", name: "Terbium", mass: "158.93", cat: "lanthanide", group: 3, period: 6 },
  { num: 66, sym: "Dy", name: "Dysprosium", mass: "162.50", cat: "lanthanide", group: 3, period: 6 },
  { num: 67, sym: "Ho", name: "Holmium", mass: "164.93", cat: "lanthanide", group: 3, period: 6 },
  { num: 68, sym: "Er", name: "Erbium", mass: "167.26", cat: "lanthanide", group: 3, period: 6 },
  { num: 69, sym: "Tm", name: "Thulium", mass: "168.93", cat: "lanthanide", group: 3, period: 6 },
  { num: 70, sym: "Yb", name: "Ytterbium", mass: "173.05", cat: "lanthanide", group: 3, period: 6 },
  { num: 71, sym: "Lu", name: "Lutetium", mass: "174.97", cat: "lanthanide", group: 3, period: 6 },
  { num: 72, sym: "Hf", name: "Hafnium", mass: "178.49", cat: "transition", group: 4, period: 6 },
  { num: 73, sym: "Ta", name: "Tantalum", mass: "180.95", cat: "transition", group: 5, period: 6 },
  { num: 74, sym: "W", name: "Tungsten", mass: "183.84", cat: "transition", group: 6, period: 6 },
  { num: 75, sym: "Re", name: "Rhenium", mass: "186.21", cat: "transition", group: 7, period: 6 },
  { num: 76, sym: "Os", name: "Osmium", mass: "190.23", cat: "transition", group: 8, period: 6 },
  { num: 77, sym: "Ir", name: "Iridium", mass: "192.22", cat: "transition", group: 9, period: 6 },
  { num: 78, sym: "Pt", name: "Platinum", mass: "195.08", cat: "transition", group: 10, period: 6 },
  { num: 79, sym: "Au", name: "Gold", mass: "196.97", cat: "transition", group: 11, period: 6 },
  { num: 80, sym: "Hg", name: "Mercury", mass: "200.59", cat: "transition", group: 12, period: 6 },
  { num: 81, sym: "Tl", name: "Thallium", mass: "204.38", cat: "post", group: 13, period: 6 },
  { num: 82, sym: "Pb", name: "Lead", mass: "207.2", cat: "post", group: 14, period: 6 },
  { num: 83, sym: "Bi", name: "Bismuth", mass: "208.98", cat: "post", group: 15, period: 6 },
  { num: 84, sym: "Po", name: "Polonium", mass: "209", cat: "post", group: 16, period: 6 },
  { num: 85, sym: "At", name: "Astatine", mass: "210", cat: "halogen", group: 17, period: 6 },
  { num: 86, sym: "Rn", name: "Radon", mass: "222", cat: "noble", group: 18, period: 6 },
  { num: 87, sym: "Fr", name: "Francium", mass: "223", cat: "alkali", group: 1, period: 7 },
  { num: 88, sym: "Ra", name: "Radium", mass: "226", cat: "alkaline", group: 2, period: 7 },
  { num: 89, sym: "Ac", name: "Actinium", mass: "227", cat: "actinide", group: 3, period: 7 },
  { num: 90, sym: "Th", name: "Thorium", mass: "232.04", cat: "actinide", group: 3, period: 7 },
  { num: 91, sym: "Pa", name: "Protactinium", mass: "231.04", cat: "actinide", group: 3, period: 7 },
  { num: 92, sym: "U", name: "Uranium", mass: "238.03", cat: "actinide", group: 3, period: 7 },
  { num: 93, sym: "Np", name: "Neptunium", mass: "237", cat: "actinide", group: 3, period: 7 },
  { num: 94, sym: "Pu", name: "Plutonium", mass: "244", cat: "actinide", group: 3, period: 7 },
  { num: 95, sym: "Am", name: "Americium", mass: "243", cat: "actinide", group: 3, period: 7 },
  { num: 96, sym: "Cm", name: "Curium", mass: "247", cat: "actinide", group: 3, period: 7 },
  { num: 97, sym: "Bk", name: "Berkelium", mass: "247", cat: "actinide", group: 3, period: 7 },
  { num: 98, sym: "Cf", name: "Californium", mass: "251", cat: "actinide", group: 3, period: 7 },
  { num: 99, sym: "Es", name: "Einsteinium", mass: "252", cat: "actinide", group: 3, period: 7 },
  { num: 100, sym: "Fm", name: "Fermium", mass: "257", cat: "actinide", group: 3, period: 7 },
  { num: 101, sym: "Md", name: "Mendelevium", mass: "258", cat: "actinide", group: 3, period: 7 },
  { num: 102, sym: "No", name: "Nobelium", mass: "259", cat: "actinide", group: 3, period: 7 },
  { num: 103, sym: "Lr", name: "Lawrencium", mass: "266", cat: "actinide", group: 3, period: 7 },
  { num: 104, sym: "Rf", name: "Rutherfordium", mass: "267", cat: "transition", group: 4, period: 7 },
  { num: 105, sym: "Db", name: "Dubnium", mass: "268", cat: "transition", group: 5, period: 7 },
  { num: 106, sym: "Sg", name: "Seaborgium", mass: "269", cat: "transition", group: 6, period: 7 },
  { num: 107, sym: "Bh", name: "Bohrium", mass: "270", cat: "transition", group: 7, period: 7 },
  { num: 108, sym: "Hs", name: "Hassium", mass: "277", cat: "transition", group: 8, period: 7 },
  { num: 109, sym: "Mt", name: "Meitnerium", mass: "278", cat: "unknown", group: 9, period: 7 },
  { num: 110, sym: "Ds", name: "Darmstadtium", mass: "281", cat: "unknown", group: 10, period: 7 },
  { num: 111, sym: "Rg", name: "Roentgenium", mass: "282", cat: "unknown", group: 11, period: 7 },
  { num: 112, sym: "Cn", name: "Copernicium", mass: "285", cat: "transition", group: 12, period: 7 },
  { num: 113, sym: "Nh", name: "Nihonium", mass: "286", cat: "unknown", group: 13, period: 7 },
  { num: 114, sym: "Fl", name: "Flerovium", mass: "289", cat: "unknown", group: 14, period: 7 },
  { num: 115, sym: "Mc", name: "Moscovium", mass: "290", cat: "unknown", group: 15, period: 7 },
  { num: 116, sym: "Lv", name: "Livermorium", mass: "293", cat: "unknown", group: 16, period: 7 },
  { num: 117, sym: "Ts", name: "Tennessine", mass: "294", cat: "unknown", group: 17, period: 7 },
  { num: 118, sym: "Og", name: "Oganesson", mass: "294", cat: "unknown", group: 18, period: 7 },
];

export function PeriodicTable() {
  const [selected, setSelected] = useState<Element | null>(null);
  const [query, setQuery] = useState("");

  const filtered = (el: Element) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase().trim();
    return (
      el.name.toLowerCase().includes(q) ||
      el.sym.toLowerCase().includes(q) ||
      String(el.num).includes(q)
    );
  };

  const isLanthanide = (n: number) => n >= 57 && n <= 71;
  const isActinide = (n: number) => n >= 89 && n <= 103;

  return (
    <div className="flex flex-col gap-3">
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="🔍 Search by name, symbol, or number..."
        className="rounded-full"
      />

      <div className="overflow-x-auto">
        <div
          className="grid gap-0.5"
          style={{
            gridTemplateColumns: "repeat(18, minmax(28px, 1fr))",
            minWidth: "640px",
          }}
        >
          {/* Main grid (non-lanthanide/actinide) */}
          {ELEMENTS.filter(
            (el) => !isLanthanide(el.num) && !isActinide(el.num),
          ).map((el) => {
            const cat = CATEGORIES[el.cat];
            const dim = !filtered(el);
            return (
              <button
                key={el.num}
                onClick={() => setSelected(el)}
                style={{
                  gridColumn: el.group,
                  gridRow: el.period,
                }}
                className={`group relative flex aspect-square flex-col items-center justify-center rounded-md border border-black/5 ${cat.bg} ${cat.text} transition-all hover:scale-110 hover:shadow-md hover:z-10 ${
                  dim ? "opacity-25" : "opacity-100"
                }`}
                title={`${el.name} (${el.sym}) — ${el.mass}`}
              >
                <span className="text-[7px] font-medium leading-none opacity-70">
                  {el.num}
                </span>
                <span className="text-[10px] font-bold leading-tight sm:text-xs">
                  {el.sym}
                </span>
              </button>
            );
          })}
        </div>

        {/* Lanthanide / Actinide rows */}
        <div
          className="mt-2 grid gap-0.5"
          style={{
            gridTemplateColumns: "repeat(15, minmax(28px, 1fr))",
            minWidth: "540px",
          }}
        >
          <div className="col-span-2 flex items-center pr-1 text-[9px] font-semibold text-muted-foreground">
            57-71 →
          </div>
          {ELEMENTS.filter((el) => isLanthanide(el.num)).map((el) => {
            const cat = CATEGORIES[el.cat];
            const dim = !filtered(el);
            return (
              <button
                key={el.num}
                onClick={() => setSelected(el)}
                className={`flex aspect-square flex-col items-center justify-center rounded-md border border-black/5 ${cat.bg} ${cat.text} transition-all hover:scale-110 hover:shadow-md ${dim ? "opacity-25" : ""}`}
                title={`${el.name} (${el.sym})`}
              >
                <span className="text-[7px] opacity-70">{el.num}</span>
                <span className="text-[10px] font-bold">{el.sym}</span>
              </button>
            );
          })}
        </div>
        <div
          className="mt-0.5 grid gap-0.5"
          style={{
            gridTemplateColumns: "repeat(15, minmax(28px, 1fr))",
            minWidth: "540px",
          }}
        >
          <div className="col-span-2 flex items-center pr-1 text-[9px] font-semibold text-muted-foreground">
            89-103 →
          </div>
          {ELEMENTS.filter((el) => isActinide(el.num)).map((el) => {
            const cat = CATEGORIES[el.cat];
            const dim = !filtered(el);
            return (
              <button
                key={el.num}
                onClick={() => setSelected(el)}
                className={`flex aspect-square flex-col items-center justify-center rounded-md border border-black/5 ${cat.bg} ${cat.text} transition-all hover:scale-110 hover:shadow-md ${dim ? "opacity-25" : ""}`}
                title={`${el.name} (${el.sym})`}
              >
                <span className="text-[7px] opacity-70">{el.num}</span>
                <span className="text-[10px] font-bold">{el.sym}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(CATEGORIES).map(([k, v]) => (
          <span
            key={k}
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${v.bg} ${v.text}`}
          >
            {v.label}
          </span>
        ))}
      </div>

      {/* Detail dialog */}
      <AnimatePresence>
        {selected && (
          <Dialog
            open={!!selected}
            onOpenChange={(o) => !o && setSelected(null)}
          >
            <DialogContent className="max-w-xs">
              <DialogHeader>
                <div
                  className={`mb-2 flex aspect-square w-full max-w-[120px] flex-col items-center justify-center rounded-2xl ${CATEGORIES[selected.cat].bg} ${CATEGORIES[selected.cat].text} shadow-md`}
                >
                  <span className="text-xs font-medium opacity-70">
                    {selected.num}
                  </span>
                  <span className="text-4xl font-black">{selected.sym}</span>
                  <span className="text-xs font-medium">
                    {selected.mass}
                  </span>
                </div>
                <DialogTitle className="text-center text-2xl">
                  {selected.name}
                </DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl bg-muted p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">
                    Atomic #
                  </p>
                  <p className="font-bold">{selected.num}</p>
                </div>
                <div className="rounded-xl bg-muted p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">
                    Symbol
                  </p>
                  <p className="font-bold">{selected.sym}</p>
                </div>
                <div className="rounded-xl bg-muted p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">
                    Atomic Mass
                  </p>
                  <p className="font-bold">{selected.mass} u</p>
                </div>
                <div className="rounded-xl bg-muted p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">
                    Category
                  </p>
                  <p className="font-bold">{CATEGORIES[selected.cat].label}</p>
                </div>
                <div className="rounded-xl bg-muted p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">
                    Group
                  </p>
                  <p className="font-bold">{selected.group}</p>
                </div>
                <div className="rounded-xl bg-muted p-2">
                  <p className="text-[10px] uppercase text-muted-foreground">
                    Period
                  </p>
                  <p className="font-bold">{selected.period}</p>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}
