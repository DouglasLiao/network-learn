import pythonEn from "./en/shannon_limit.py"
import pythonPt from "./pt-BR/limite_de_shannon.py"

export const EXAMPLES = {
  "pt-BR": {
    python: { file: "limite_de_shannon.py", code: pythonPt },
  },
  en: {
    python: { file: "shannon_limit.py", code: pythonEn },
  },
} as const
