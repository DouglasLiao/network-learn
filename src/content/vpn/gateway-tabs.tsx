import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import windowExample from "./examples/janela.py"
import { IPSEC_NUMBERS, IPSEC_PROTOCOLS, RECEIVER_CHECKS } from "./facts"

export const GATEWAY_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Quem está no caminho pode mais do que ler. Pode <strong>mudar</strong> um pacote, <strong>repetir</strong> um que
          gravou ou <strong>atrasar</strong> outro. Cada ataque pede uma defesa diferente.
        </p>
        <h3>Três defesas</h3>
        <ul>
          <li>
            <strong>Cifra:</strong> sem a chave, o conteúdo não faz sentido.
          </li>
          <li>
            <strong>Integridade:</strong> uma conta feita com a chave acompanha o pacote. Se um bit muda, ela não bate.
          </li>
          <li>
            <strong>Número:</strong> cada pacote tem o seu, e o gateway não aceita o mesmo duas vezes.
          </li>
        </ul>
        <h3>AH ou ESP</h3>
        <p>
          O <strong>AH</strong> confere, mas não cifra. O <strong>ESP</strong> faz as duas coisas, e por isso é o usado nas VPNs.
        </p>
        <h3>Por que uma janela</h3>
        <p>
          Pacotes podem chegar fora de ordem sem ataque nenhum. O gateway aceita atrasos pequenos: lembra os últimos números e
          recusa o que ficou para trás. Assim não precisa guardar uma lista sem fim.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          A janela tem 8 números, quando as reais têm 64 ou mais. As chaves já estão combinadas, e trocar a proteção recomeça a
          contagem. Um pacote segurado por Eva não é reenviado; numa conexão TCP, seria.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>As partes do IPsec</h3>
        <FactTable rows={IPSEC_PROTOCOLS} />
        <h3>O que o gateway faz com cada pacote</h3>
        <FactTable rows={RECEIVER_CHECKS} />
        <p>
          A ordem importa. Se o número fosse anotado antes da conferência, Eva poderia gastar números com pacotes falsos e fazer
          o gateway recusar os verdadeiros.
        </p>
        <h3>Associação de segurança</h3>
        <p>
          É o acordo entre os dois lados: cifra, chaves e contagem. Vale para um sentido só, então uma VPN usa pelo menos duas.
        </p>
        <h3>AH e NAT não combinam</h3>
        <p>
          O AH protege também os endereços de fora. Quando o roteador do café troca a origem, a conta deixa de bater. O simulador
          deixa o AH passar para que se veja o que ele faz.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Um gateway que não se deixa enganar</h3>
        <p>
          O programa confere o número e a integridade, com uma chave que só os dois lados têm. Passam por ele um pacote bom, uma
          cópia, um alterado e um atrasado:
        </p>
        <CodeBlock file="janela.py" code={windowExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Números do IPsec</h3>
        <FactTable rows={IPSEC_NUMBERS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 8.7.2 a 8.7.5</li>
          <li>Forouzan, 4ª ed.: seção 32.1</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc4302">RFC 4302</a>, o AH
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc4303">RFC 4303</a>, o ESP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc7296">RFC 7296</a>, o IKEv2
          </li>
        </ul>
      </>
    ),
  },
]
