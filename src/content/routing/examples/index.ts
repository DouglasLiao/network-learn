import prefixEn from "./en/longest_prefix.py"
import tracerouteEn from "./en/traceroute.py"
import prefixPt from "./pt-BR/prefixo_mais_longo.py"
import traceroutePt from "./pt-BR/traceroute.py"

export const EXAMPLES = {
  "pt-BR": {
    prefix: { file: "prefixo_mais_longo.py", code: prefixPt },
    traceroute: { file: "traceroute.py", code: traceroutePt },
  },
  en: {
    prefix: { file: "longest_prefix.py", code: prefixEn },
    traceroute: { file: "traceroute.py", code: tracerouteEn },
  },
} as const
