import caesarEn from "./en/caesar.py"
import tlsEn from "./en/tls_connection.py"
import rulesEn from "./en/rules.sh"
import rsaEn from "./en/small_rsa.py"
import caesarPt from "./pt-BR/cesar.py"
import tlsPt from "./pt-BR/conexao_tls.py"
import rulesPt from "./pt-BR/regras.sh"
import rsaPt from "./pt-BR/rsa_pequeno.py"

export const EXAMPLES = {
  "pt-BR": {
    caesar: { file: "cesar.py", code: caesarPt },
    tls: { file: "conexao_tls.py", code: tlsPt },
    rules: { file: "regras.sh", code: rulesPt },
    rsa: { file: "rsa_pequeno.py", code: rsaPt },
  },
  en: {
    caesar: { file: "caesar.py", code: caesarEn },
    tls: { file: "tls_connection.py", code: tlsEn },
    rules: { file: "rules.sh", code: rulesEn },
    rsa: { file: "small_rsa.py", code: rsaEn },
  },
} as const
