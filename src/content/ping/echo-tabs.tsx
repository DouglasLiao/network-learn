import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"

import echoExample from "./examples/eco.py"
import { ECHO_HEADER, ECHO_LIMITS, PING_SPECS, REPLY_RECIPE } from "./facts"

export const ECHO_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Na outra jornada, o pacote sobe até o servidor web. Aqui ele para antes: o <strong>sistema operacional</strong> lê o
          ICMP e responde sozinho. Um computador sem nenhum programa aberto responde ao ping do mesmo jeito.
        </p>
        <h3>O que a resposta prova</h3>
        <ul>
          <li>Há caminho de ida e de volta.</li>
          <li>O sistema está ligado, com aquele endereço.</li>
          <li>Nenhum filtro descartou o ICMP.</li>
        </ul>
        <h3>O que ela não prova</h3>
        <p>
          O site pode estar fora do ar com o ping respondendo, porque são partes diferentes. O contrário também acontece: o site
          abre, e o ping não volta. Para saber do serviço, teste o serviço.
        </p>
        <h3>Sem porta, como saber de quem é</h3>
        <p>
          Dois programas podem dar ping ao mesmo tempo. O <strong>identificador</strong> separa um do outro, no papel que a porta
          teria, e a <strong>sequência</strong> separa os pedidos de cada um. Por isso os dois voltam iguais.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O pedido leva 16 bytes de dados, e um real leva 32 ou 56. Se a resposta sai com tipo 8, o computador de quem perguntou
          responderia a ela, e essa mensagem a mais não aparece.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>A mensagem de eco</h3>
        <p>Cada linha tem 32 bits. Escolha um campo para ver o que ele faz.</p>
        <HeaderDiagram label="Campos da mensagem de eco ICMP" fields={ECHO_HEADER} initial={0} />
        <h3>Do pedido à resposta</h3>
        <FactTable rows={REPLY_RECIPE} />
        <h3>Por que a soma muda pouco</h3>
        <p>
          O checksum soma palavras de 16 bits e inverte o resultado. O tipo ocupa a metade alta da primeira palavra: tirar 8 dali
          tira <code>0x0800</code> da soma, e o checksum sobe <code>0x0800</code>. Compare os dois no painel de bytes.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Responder a um eco</h3>
        <p>O mesmo pedido do simulador, com os mesmos bytes:</p>
        <CodeBlock file="eco.py" code={echoExample} />
        <p>
          Enviar ICMP de verdade costuma exigir permissão de administrador. Por isso o exemplo só monta e confere as mensagens.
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
        <h3>Quando o sistema não responde</h3>
        <FactTable rows={ECHO_LIMITS} />
        <h3>No IPv6</h3>
        <p>
          O pedido é o tipo 128, e a resposta, o 129. O ICMPv6 também faz o trabalho do ARP, então bloqueá-lo por inteiro
          derruba a rede.
        </p>
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seção 4.4.3</li>
          <li>Forouzan, 4ª ed.: seção 21.2</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc792">RFC 792</a>, o ICMP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</a>, que obriga todo computador a responder ao eco
          </li>
        </ul>
      </>
    ),
  },
]
