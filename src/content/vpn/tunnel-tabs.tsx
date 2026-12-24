import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import tunnelExample from "./examples/tunel.py"
import { IPSEC_MODES, PRIVATE_RANGES, TUNNEL_BYTES, VPN_KINDS } from "./facts"

export const TUNNEL_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Uma <strong>VPN</strong> faz seu computador parecer ligado a uma rede em que ele não está. Para isso, põe cada pacote
          inteiro dentro de outro, que a internet sabe entregar.
        </p>
        <h3>Dois cabeçalhos IP</h3>
        <ul>
          <li>
            <strong>O de dentro</strong> tem o destino de verdade, muitas vezes um endereço privado.
          </li>
          <li>
            <strong>O de fora</strong> vai do seu computador até o gateway. É só ele que os roteadores leem.
          </li>
        </ul>
        <h3>Tudo ou só uma parte</h3>
        <p>
          A VPN pode levar todo o tráfego ou só o da empresa. Com tudo, o café só vê que há uma
          conversa com o gateway, quando e de que tamanho, mas cada site fica mais longe. Com uma parte, o resto vai direto, à
          vista de quem estiver no caminho.
        </p>
        <h3>Quem sabe o quê</h3>
        <p>
          A VPN não apaga seus rastros, só muda quem os vê. O café deixa de saber aonde você vai, e o dono do gateway passa a
          saber.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O túnel já está montado, e só se vê a ida. A chave foi combinada antes. No endereço de fora, o café faz NAT, por isso o
          ESP vai dentro de um pacote UDP.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>O embrulho, de fora para dentro</h3>
        <FactTable rows={TUNNEL_BYTES} />
        <h3>Por que não coube</h3>
        <p>
          Um enlace Ethernet leva até 1500 bytes por pacote. Se o original já tem 1500, não sobra lugar. Por isso, a placa de
          rede da VPN anuncia um limite menor, e os programas mandam pacotes que cabem.
        </p>
        <h3>Dois modos</h3>
        <FactTable rows={IPSEC_MODES} />
        <h3>Outras VPNs</h3>
        <FactTable rows={VPN_KINDS} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Embrulhar e desembrulhar</h3>
        <p>
          O programa monta um pacote IP e o coloca dentro de outro, ainda sem cifra. Depois faz a conta do espaço com o ESP. O
          maior pacote que cabe tem 1438 bytes:
        </p>
        <CodeBlock file="tunel.py" code={tunnelExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Endereços que a internet não leva</h3>
        <FactTable rows={PRIVATE_RANGES} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 8.7.1 e 8.7.4</li>
          <li>Forouzan, 4ª ed.: seção 32.1</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc4301">RFC 4301</a>, a arquitetura do IPsec
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc3948">RFC 3948</a>, o ESP dentro de UDP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc4106">RFC 4106</a>, o ESP com AES-GCM
          </li>
        </ul>
      </>
    ),
  },
]
