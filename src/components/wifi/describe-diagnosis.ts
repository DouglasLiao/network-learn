import {
  FAULTS,
  OUTSIDE_ADDRESS,
  ROUTER_ADDRESS,
  SITE,
  TESTS,
  type FaultId,
  type TestId,
} from "@/constants/wifi"
import { HEALTHY, type Result } from "@/engines/wifi/diagnosis"
import type { ProbeStep, Verdict } from "@/hooks/useDiagnosis"

const labelOf = (list: readonly { id: string, label: string }[], id: string) => list.find((item) => item.id === id)?.label ?? ""

/** Lines that each test leaves on the screen. */
export function printResult({ test, outcome, setup }: Result): string {
  if (setup) return `endereço ${setup.address}, saída ${setup.gateway ?? "nenhuma"}`
  if (test === "name") {
    if (outcome === "ok") return `${SITE.name} é ${SITE.address}`
    return outcome === "no-route" ? "nenhum servidor DNS configurado" : "o servidor DNS não respondeu"
  }
  if (test === "page") {
    switch (outcome) {
      case "no-route":
        return "você está sem rede"
      case "no-neighbor":
        return `sem conexão com ${SITE.address}`
      case "silence":
        return `não achei o endereço de ${SITE.name}`
      case "redirected":
        return `302, vá para http://${ROUTER_ADDRESS}/termos`
      case "site-error":
        return "503, serviço indisponível"
      case "ok":
        return "200 OK"
    }
  }
  switch (outcome) {
    case "ok":
      return `resposta de ${test === "router" ? ROUTER_ADDRESS : OUTSIDE_ADDRESS}`
    case "no-route":
      return "rede inacessível"
    case "no-neighbor":
      return `resposta de ${HEALTHY.address}: destino inacessível`
    default:
      return "tempo esgotado, sem resposta"
  }
}

/** What a result says, without telling the answer. */
const READINGS: Record<TestId, (result: Result) => string> = {
  address: () => `Compare com o normal desta casa: um endereço 192.168.0.x, com a saída em ${ROUTER_ADDRESS}.`,
  router: ({ outcome }) =>
    outcome === "ok"
      ? "O ar e o roteador estão bem. O defeito está depois deles, ou na configuração do notebook."
      : "O notebook nem tentou: ele não sabe chegar à rede do roteador.",
  outside: ({ outcome }) =>
    outcome === "ok"
      ? "Há caminho até a internet. Se a página não abre, a causa é outra."
      : outcome === "silence"
        ? "O pacote passou do notebook para o roteador e não voltou."
        : "O pacote nem saiu do notebook, ou ninguém o recebeu.",
  name: ({ outcome }) =>
    outcome === "ok"
      ? "O nome virou endereço. O DNS desta casa é o próprio roteador, que pergunta ao provedor."
      : "Sem o endereço do site, o navegador não tem para onde ir.",
  page: ({ outcome }) =>
    outcome === "redirected" || outcome === "site-error"
      ? "Alguém respondeu. Veja quem foi e o que disse."
      : "A página depende de tudo o que vem antes. Sozinha, diz pouco sobre a causa.",
}

const FIXES: Record<FaultId, string> = {
  dhcp: "O 169.254 foi escolhido pelo próprio notebook, porque o DHCP não respondeu. Reconecte ou reinicie o roteador.",
  gateway: "O notebook mandava tudo para um endereço sem dono. Apague a configuração feita à mão e deixe o DHCP cuidar disso.",
  dns: "A internet funcionava, mas ninguém traduzia nomes. Use outro servidor DNS, ou espere este voltar.",
  portal: "O roteador segura quem ainda não aceitou os termos. Abra uma página sem HTTPS, e o portal aparece.",
  provider: "Dentro de casa está tudo certo. Só resta avisar o provedor, ou usar a rede do celular.",
  site: "O defeito não era seu. A internet estava boa, e o servidor da loja respondeu com um erro.",
}

const STEP_TEXT = {
  question: "A pergunta está a caminho",
  answer: "A resposta está voltando",
  lost: "O pacote se perdeu",
} as const satisfies Record<ProbeStep["tone"], string>

type State = { current: ProbeStep | undefined, verdict: Verdict | null, last: Result | undefined }

export function describeDiagnosis({ current, verdict, last }: State) {
  if (verdict?.right) {
    const name = labelOf(FAULTS, verdict.guess)
    return {
      title: verdict.proven ? `Provado: ${name}` : `Certo, mas no chute: ${name}`,
      detail: verdict.proven
        ? FIXES[verdict.guess]
        : "Os testes feitos ainda deixavam outros suspeitos. No próximo, junte provas antes de acusar.",
    }
  }
  if (current) return { title: STEP_TEXT[current.tone], detail: "Siga o pacote e veja até onde ele chega." }
  if (verdict) {
    const test = labelOf(TESTS, verdict.clue.test)
    return {
      title: `Não é isso: ${labelOf(FAULTS, verdict.guess)}`,
      detail: verdict.clue.seen
        ? `Se fosse, o teste “${test}” teria outro resultado. Releia o que ele mostrou.`
        : `O teste “${test}” separa esse suspeito do verdadeiro, e ainda não foi feito.`,
    }
  }
  return last
    ? { title: labelOf(TESTS, last.test), detail: READINGS[last.test](last) }
    : { title: "Conectado, sem internet", detail: "O Wi-Fi está ligado, e a página não abre. Teste de perto para longe e descubra a causa." }
}
