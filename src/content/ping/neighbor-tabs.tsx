import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"

import arpExample from "./examples/arp.py"
import neighborsExample from "./examples/vizinhos.sh"
import { ARP_MESSAGE, ARP_NUMBERS, LOCAL_MESSAGES, NEXT_HOPS } from "./facts"

export const NEIGHBOR_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Você manda um ping para um IP. A placa de rede, porém, só entrega quadros a um endereço <strong>MAC</strong>. Quem
          traduz um no outro é o <strong>ARP</strong>, com uma pergunta a todos e uma resposta do dono.
        </p>
        <h3>De quem é o MAC</h3>
        <FactTable rows={NEXT_HOPS} />
        <p>
          Para um site, o quadro vai ao MAC do roteador, e o pacote dentro dele leva o IP do site. Cada roteador do caminho põe
          o pacote num quadro novo.
        </p>
        <h3>Por que o primeiro ping demora mais</h3>
        <p>
          Ele espera a pergunta e a resposta do ARP. Os seguintes acham o MAC na tabela e saem direto. Dentro de casa, a
          diferença é clara. Para um site distante, ela some no tempo da viagem.
        </p>
        <h3>Duas mensagens, dois lugares</h3>
        <p>
          Se ninguém responde ao ARP, o ping não sai. &quot;Host inacessível&quot; é o seu computador falando. Se o MAC ainda
          está na tabela, o ping sai, some, e a mensagem é &quot;esgotado o tempo&quot;.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Cada resposta vale 60 segundos. Sistemas reais têm prazos próprios e, antes de esquecer, costumam conferir se o
          vizinho ainda está lá. Aqui os aparelhos usam cabo, e o roteador já sabe o caminho dos sites.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>A mensagem ARP</h3>
        <p>
          Ela vai direto no quadro Ethernet, sem IP. Os dois últimos campos aparecem resumidos: cada um leva um MAC e um IP.
        </p>
        <HeaderDiagram label="Campos da mensagem ARP" fields={ARP_MESSAGE} initial={4} />
        <h3>Pergunta a todos, resposta a um</h3>
        <ol>
          <li>A pergunta vai para ff:ff:ff:ff:ff:ff, e o switch a entrega a todos.</li>
          <li>Cada aparelho compara o IP procurado com o próprio. Só o dono responde.</li>
          <li>O dono anota quem perguntou, então não precisa perguntar de volta.</li>
        </ol>
        <h3>Qualquer um pode responder</h3>
        <p>
          O ARP não confere quem fala. Um aparelho da mesma rede pode dizer que é o roteador e receber o que era dele. Switches
          melhores barram respostas falsas, e o HTTPS protege o conteúdo mesmo que elas passem.
        </p>
        <h3>No IPv6</h3>
        <p>O ARP não existe. A mesma pergunta é feita por ICMPv6, na descoberta de vizinhos.</p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>A pergunta, byte a byte</h3>
        <p>
          O programa decide de quem é o MAC que falta e monta o quadro com a pergunta. Ele não envia nada:
        </p>
        <CodeBlock file="arp.py" code={arpExample} />
        <h3>No seu terminal</h3>
        <CodeBlock file="vizinhos.sh" code={neighborsExample} />
        <p>O último ping deve falhar com uma mensagem do seu próprio endereço. O texto muda com o sistema.</p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <FactTable rows={ARP_NUMBERS} />
        <h3>Quem está falando</h3>
        <FactTable rows={LOCAL_MESSAGES} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seção 5.4.1</li>
          <li>Forouzan, 4ª ed.: seção 21.1</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc826">RFC 826</a>, o ARP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</a>, seção 2.3.2: validade da tabela e o pacote que espera
          </li>
        </ul>
      </>
    ),
  },
]
