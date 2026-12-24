import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import inviteExample from "./examples/convite.py"
import { SDP_LINES, SIP_CODES, SIP_METHODS, SIP_NUMBERS } from "./facts"

export const CALL_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Antes de haver voz, é preciso achar a outra pessoa, fazer o telefone dela tocar e combinar como o som será escrito.
          O <strong>SIP</strong> cuida disso, e só disso: ele não leva a voz.
        </p>
        <h3>Um nome, muitos lugares</h3>
        <p>
          Você liga para <code>beto@voz.example</code>, não para um IP. O telefone do Beto avisa o servidor sempre que muda de
          endereço. Por isso, a mesma ligação o encontra em casa ou no trabalho.
        </p>
        <h3>Convite e resposta</h3>
        <ul>
          <li>
            <strong>INVITE:</strong> leva os formatos que você entende e o endereço que espera a voz.
          </li>
          <li>
            <strong>180:</strong> o telefone do outro está tocando.
          </li>
          <li>
            <strong>200:</strong> ele atendeu, e diz o formato e o endereço dele.
          </li>
          <li>
            <strong>ACK:</strong> você confirma, e a conversa começa.
          </li>
        </ul>
        <h3>O servidor sai de cena</h3>
        <p>Depois das apresentações, um telefone já sabe o endereço do outro. A voz vai direto, pelo caminho mais curto.</p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Os dois usam o mesmo servidor, sem pedir senha, e os telefones têm endereços públicos. Com NAT ou firewall no
          caminho, eles precisam de ajuda para se alcançar, e às vezes a voz passa por um intermediário. É o assunto de
          Segurança.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Pedidos</h3>
        <FactTable rows={SIP_METHODS} />
        <h3>Respostas</h3>
        <FactTable rows={SIP_CODES} />
        <p>
          Os códigos lembram os do HTTP, e não por acaso: o SIP tomou dele o formato em texto, com uma linha de pedido e
          cabeçalhos.
        </p>
        <h3>O som combinado</h3>
        <p>
          Dentro do convite vai outro texto, o <strong>SDP</strong>:
        </p>
        <FactTable rows={SDP_LINES} />
        <h3>Por que o ACK</h3>
        <p>
          O SIP costuma ir por UDP, que não garante a entrega. Entre o toque e o atendimento podem passar muitos segundos, e
          quem atendeu precisa saber que a resposta chegou.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Escrever um convite e responder a ele</h3>
        <p>
          O programa monta o texto que o seu telefone enviaria. Depois, três telefones diferentes procuram nele um formato que
          conheçam:
        </p>
        <CodeBlock file="convite.py" code={inviteExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Portas e prazos</h3>
        <FactTable rows={SIP_NUMBERS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seção 7.4</li>
          <li>Forouzan, 4ª ed.: seção 29.8</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc3261">RFC 3261</a>, o SIP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8866">RFC 8866</a>, o SDP
          </li>
        </ul>
      </>
    ),
  },
]
