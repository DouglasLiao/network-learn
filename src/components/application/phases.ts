import type { Phase } from "@/lib/web/visit";

/** The three parts of a visit. Colors were checked for contrast and color blindness on the panel. */
export const PHASES: readonly { id: Phase; label: string; color: string }[] = [
  { id: "dns", label: "DNS", color: "#c98a1c" },
  { id: "tcp", label: "TCP", color: "#e8643f" },
  { id: "http", label: "HTTP", color: "#1fa899" },
];
