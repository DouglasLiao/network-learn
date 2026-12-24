import leaseEn from "./en/dhcp.sh"
import probeEn from "./en/diagnosis.py"
import commandsEn from "./en/diagnosis.sh"
import networkEn from "./en/my_network.py"
import rangeEn from "./en/range.py"
import secrecyEn from "./en/secrecy.py"
import keyEn from "./en/wifi_key.py"
import rangePt from "./pt-BR/alcance.py"
import keyPt from "./pt-BR/chave_wifi.py"
import leasePt from "./pt-BR/dhcp.sh"
import probePt from "./pt-BR/diagnostico.py"
import commandsPt from "./pt-BR/diagnostico.sh"
import networkPt from "./pt-BR/minha_rede.py"
import secrecyPt from "./pt-BR/sigilo.py"

export const EXAMPLES = {
  "pt-BR": {
    range: { file: "alcance.py", code: rangePt },
    lease: { file: "dhcp.sh", code: leasePt },
    network: { file: "minha_rede.py", code: networkPt },
    probe: { file: "diagnostico.py", code: probePt },
    commands: { file: "diagnostico.sh", code: commandsPt },
    key: { file: "chave_wifi.py", code: keyPt },
    secrecy: { file: "sigilo.py", code: secrecyPt },
  },
  en: {
    range: { file: "range.py", code: rangeEn },
    lease: { file: "dhcp.sh", code: leaseEn },
    network: { file: "my_network.py", code: networkEn },
    probe: { file: "diagnosis.py", code: probeEn },
    commands: { file: "diagnosis.sh", code: commandsEn },
    key: { file: "wifi_key.py", code: keyEn },
    secrecy: { file: "secrecy.py", code: secrecyEn },
  },
} as const
