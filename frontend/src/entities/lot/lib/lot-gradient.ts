const GRADIENTS = [
  "from-violet-600 via-fuchsia-400/70 to-amber-300",
  "from-sky-500 via-blue-700 to-indigo-950",
  "from-orange-500 via-orange-700 to-red-900",
  "from-emerald-500 via-emerald-700 to-teal-950",
  "from-pink-500 via-fuchsia-600 to-violet-800",
  "from-cyan-500 via-sky-800 to-slate-900",
] as const;

export const getLotGradient = (id: number) => GRADIENTS[id % GRADIENTS.length];
