import commandsEn from "./en/commands.sh"
import pythonEn from "./en/conditional_request.py"
import commandsPt from "./pt-BR/comandos.sh"
import pythonPt from "./pt-BR/pedido_condicional.py"

export const EXAMPLES = {
  "pt-BR": {
    commands: { file: "comandos.sh", code: commandsPt },
    python: { file: "pedido_condicional.py", code: pythonPt },
  },
  en: {
    commands: { file: "commands.sh", code: commandsEn },
    python: { file: "conditional_request.py", code: pythonEn },
  },
} as const
