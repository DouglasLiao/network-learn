import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import devicesExample from "./examples/dois_aparelhos.py"
import { ACCESS_COMPARISON, ACCESS_PORTS, IMAP_COMMANDS, POP_COMMANDS } from "./facts"

export const MAILBOX_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          O SMTP deixou a mensagem no servidor da Bia. Falta levá-la às telas. Há dois jeitos, e a diferença está em{" "}
          <strong>onde a caixa mora</strong>.
        </p>
        <h3>IMAP: a caixa fica no servidor</h3>
        <p>
          Os aparelhos mostram uma cópia. Ler, arquivar e apagar são pedidos ao servidor, e por isso aparecem em todas as telas.
          Sem rede, o aparelho anota as mudanças e as conta na volta.
        </p>
        <h3>POP3: cada um leva a sua</h3>
        <p>
          O aparelho baixa as mensagens e, no uso clássico, manda apagá-las do servidor. Quem chega depois não acha nada. Se o
          servidor guardar as cópias, os dois aparelhos as recebem, mas nenhum sabe o que o outro fez.
        </p>
        <h3>E o webmail?</h3>
        <p>
          No navegador, quem fala com a caixa é o site, e você fala com o site por HTTP. O efeito é o do IMAP: tudo fica no
          servidor.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Não há senha nem TLS. No IMAP, os dois aplicativos ficam sempre à escuta e guardam as mensagens inteiras. Ao mudar de
          pasta, a mensagem mantém o número; num servidor real, ela ganha outro.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>IMAP</h3>
        <FactTable rows={IMAP_COMMANDS} />
        <h3>POP3</h3>
        <FactTable rows={POP_COMMANDS} />
        <h3>Lado a lado</h3>
        <FactTable rows={ACCESS_COMPARISON} />
        <h3>Apagar em dois tempos</h3>
        <p>
          Nos dois protocolos, apagar é marcar primeiro e remover depois. No POP3, se a conexão cai antes do <code>QUIT</code>,
          as marcas são esquecidas, e nada some.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Quem chega primeiro leva</h3>
        <p>
          Um servidor POP3 mínimo e dois aparelhos que baixam e apagam. Tire a linha do <code>pop.dele</code> para que o segundo
          também receba. Nada sai do seu computador:
        </p>
        <CodeBlock file="dois_aparelhos.py" code={devicesExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Portas</h3>
        <FactTable rows={ACCESS_PORTS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seção 2.4.4</li>
          <li>Forouzan, 4ª ed.: seção 26.2</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9051">RFC 9051</a>, o IMAP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc1939">RFC 1939</a>, o POP3
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8314">RFC 8314</a>, sobre o uso de TLS no acesso à caixa
          </li>
        </ul>
      </>
    ),
  },
]
