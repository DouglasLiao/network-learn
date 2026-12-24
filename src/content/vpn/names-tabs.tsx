import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import splitExample from "./examples/nomes.py"
import { NAME_CHOICES, NAME_CLUES, NAME_NUMBERS } from "./facts"

export const NAMES_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Antes de abrir qualquer site, o computador pergunta a um <strong>DNS</strong> qual é o endereço daquele nome. Com a
          VPN ligada, há dois a quem perguntar, e a escolha muda a resposta e quem fica sabendo.
        </p>
        <h3>Quem pode responder</h3>
        <FactTable rows={NAME_CHOICES} />
        <h3>Um nome, dois endereços</h3>
        <p>
          A empresa pode dar um endereço a quem está dentro e outro a quem está fora. O nome é o mesmo, e quem decide é o DNS que
          você consultou.
        </p>
        <h3>O vazamento</h3>
        <p>
          Mesmo com tudo na VPN, a pergunta pode escapar: o DNS do café fica na mesma rede que você, e o computador fala direto
          com os vizinhos. A página vai escondida, mas o nome dela não.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Ninguém guarda respostas, então toda visita pergunta de novo. O DNS público aparece como um só, mas é uma cadeia de
          servidores. A VPN não bloqueia o DNS do café, e muitos programas de VPN fazem isso. Toda conexão direta mostra o nome do
          site.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Como o computador aprende a dividir</h3>
        <p>
          Ao montar o túnel, o gateway entrega duas coisas: o endereço do DNS interno e a lista dos domínios que são dele. O IKE
          tem um campo para cada uma. O que termina com um desses domínios só pode ser perguntado lá dentro.
        </p>
        <h3>O que entrega o nome de um site</h3>
        <FactTable rows={NAME_CLUES} />
        <h3>DNS cifrado</h3>
        <p>
          O DNS sobre HTTPS ou TLS esconde a pergunta do café. Mas quem responde é um servidor público, que não conhece os nomes
          internos. Para esses, continua valendo o DNS da empresa.
        </p>
        <h3>Quando a VPN cai</h3>
        <p>O computador deve esquecer as respostas internas e voltar ao DNS de antes. Senão, procura endereços que não alcança.</p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Um DNS dividido</h3>
        <p>
          O programa escolhe quem responde pelo final do nome e depois decide se a conexão vai pelo túnel. Compare o endereço de{" "}
          <code>www</code> nos dois casos:
        </p>
        <CodeBlock file="nomes.py" code={splitExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Números e nomes</h3>
        <FactTable rows={NAME_NUMBERS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seção 2.5</li>
          <li>Forouzan, 4ª ed.: capítulo 25</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8598">RFC 8598</a>, o DNS dividido no IKEv2
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8484">RFC 8484</a>, o DNS sobre HTTPS
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc7858">RFC 7858</a>, o DNS sobre TLS
          </li>
        </ul>
      </>
    ),
  },
]
