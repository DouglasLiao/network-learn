import checksumEn from "./en/ipv4_checksum.py"
import commandsEn from "./en/commands.sh"
import timesEn from "./en/curl_times.sh"
import checksumPt from "./pt-BR/checksum_ipv4.py"
import commandsPt from "./pt-BR/comandos.sh"
import timesPt from "./pt-BR/tempos_do_curl.sh"

export const EXAMPLES = {
  "pt-BR": {
    checksum: { file: "checksum_ipv4.py", code: checksumPt },
    commands: { file: "comandos.sh", code: commandsPt },
    times: { file: "tempos_do_curl.sh", code: timesPt },
  },
  en: {
    checksum: { file: "ipv4_checksum.py", code: checksumEn },
    commands: { file: "commands.sh", code: commandsEn },
    times: { file: "curl_times.sh", code: timesEn },
  },
} as const
