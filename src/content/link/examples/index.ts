import commandsEn from "./en/commands.sh"
import crcEn from "./en/frame_crc.py"
import backoffEn from "./en/exponential_backoff.py"
import commandsPt from "./pt-BR/comandos.sh"
import crcPt from "./pt-BR/crc_do_quadro.py"
import backoffPt from "./pt-BR/recuo_exponencial.py"

export const EXAMPLES = {
  "pt-BR": {
    commands: { file: "comandos.sh", code: commandsPt },
    crc: { file: "crc_do_quadro.py", code: crcPt },
    backoff: { file: "recuo_exponencial.py", code: backoffPt },
  },
  en: {
    commands: { file: "commands.sh", code: commandsEn },
    crc: { file: "frame_crc.py", code: crcEn },
    backoff: { file: "exponential_backoff.py", code: backoffEn },
  },
} as const
