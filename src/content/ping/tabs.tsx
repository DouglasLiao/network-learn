import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { INITIAL_TTLS } from "@/content/routing/facts"

import commandsExample from "./examples/ping.sh"
import hopsExample from "./examples/saltos.py"
import { DELAYS, ICMP_TYPES, PING_SPECS, TRACE_VARIANTS, UNREACHABLE_CODES } from "./facts"

export const PING_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          O IP só tenta entregar. Quando não consegue, alguém precisa contar, e esse é o papel do <strong>ICMP</strong>. O ping
          usa o mesmo protocolo para fazer uma pergunta simples: você está aí?
        </p>
        <h3>Um pacote mais curto</h3>
        <p>
          O ICMP vai direto dentro do IP. Não há TCP nem UDP, então não há porta, conexão nem reenvio. Se um ping se perde, ele
          se perdeu.
        </p>
        <h3>Quem pode responder</h3>
        <ul>
          <li>
            <strong>O destino:</strong> recebeu o pedido e devolve o eco.
          </li>
          <li>
            <strong>Um roteador, porque o TTL zerou:</strong> cada um subtrai 1 antes de repassar.
          </li>
          <li>
            <strong>Um roteador, porque não há como entregar:</strong> falta rota, ou o endereço não tem dono.
          </li>
          <li>
            <strong>Ninguém:</strong> perda, firewall ou um roteador que não avisa. De fora, os três parecem iguais.
          </li>
        </ul>
        <h3>Do ping ao traceroute</h3>
        <p>
          O traceroute transforma o erro em ferramenta. Com TTL 1, o primeiro roteador responde. Com TTL 2, o segundo. E
          assim até o destino, cada um se apresentando ao descartar o pedido.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O caminho é fixo, e a volta usa o mesmo da ida. Na internet, os dois costumam ser diferentes. O traceroute daqui envia um
          pedido por TTL, e o real envia três. A espera de quem não responde não aparece.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Os tipos de mensagem</h3>
        <p>Todo ICMP começa com um tipo e um código. Os mais vistos no IPv4:</p>
        <FactTable rows={ICMP_TYPES} />
        <h3>Por que é inalcançável</h3>
        <p>No tipo 3, o código explica:</p>
        <FactTable rows={UNREACHABLE_CODES} />
        <h3>O erro leva um pedaço do culpado</h3>
        <p>
          Um aviso de erro carrega o cabeçalho IP do pacote descartado e, pelo menos, os 8 bytes seguintes. É assim que a origem
          descobre de qual programa era o pacote.
        </p>
        <p>
          Um erro ICMP nunca gera outro erro ICMP. Sem essa regra, dois computadores poderiam trocar avisos para sempre.
        </p>
        <h3>Bloquear tudo tem custo</h3>
        <p>
          O código 4 do tipo 3 avisa que o pacote é grande demais. Se o firewall o descarta, a conexão abre e depois trava: os
          pacotes pequenos passam, os grandes somem. O mais seguro é filtrar por tipo.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>No seu terminal</h3>
        <CodeBlock file="ping.sh" code={commandsExample} />
        <p>
          O segundo comando deve trazer uma linha de um roteador do seu provedor. Se nada voltar, ele é dos que não avisam.
        </p>
        <h3>O TTL conta os roteadores</h3>
        <p>
          A resposta mostra o TTL que sobrou. Os sistemas começam em valores conhecidos, então dá para saber quantos roteadores
          a resposta atravessou:
        </p>
        <CodeBlock file="saltos.py" code={hopsExample} />
        <p>
          É uma estimativa do caminho de <strong>volta</strong>. O traceroute mostra o de ida.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <FactTable rows={PING_SPECS} />
        <h3>Do que é feito o RTT</h3>
        <FactTable rows={DELAYS} />
        <p>Por fibra, um servidor a 5.000 km nunca responde em menos de 50 ms, por melhor que seja a rede.</p>
        <h3>TTL inicial mais comum</h3>
        <FactTable rows={INITIAL_TTLS} />
        <h3>Um traceroute para cada sistema</h3>
        <FactTable rows={TRACE_VARIANTS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 4.4.3, o ICMP, e 1.4, os atrasos</li>
          <li>Forouzan, 4ª ed.: seção 21.2</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc792">RFC 792</a>, o ICMP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc4443">RFC 4443</a>, o ICMP do IPv6
          </li>
        </ul>
      </>
    ),
  },
]
