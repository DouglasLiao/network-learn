import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import serverExample from "./examples/correio.py"
import messageExample from "./examples/mensagem.py"
import { MAIL_LIMITS, MAIL_PORTS, SENDER_CHECKS, SMTP_CODES, SMTP_COMMANDS } from "./facts"

export const EMAIL_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Numa página, os dois lados precisam estar ligados ao mesmo tempo. No e-mail, não. A mensagem é{" "}
          <strong>guardada e repassada</strong>: cada servidor só a esquece depois que o próximo diz que a recebeu.
        </p>
        <h3>Três papéis</h3>
        <ul>
          <li>
            <strong>Programa de e-mail:</strong> onde você escreve e lê. Pode ser um site.
          </li>
          <li>
            <strong>Servidor:</strong> guarda as caixas de entrada e a fila de saída.
          </li>
          <li>
            <strong>SMTP:</strong> a conversa que leva a mensagem adiante.
          </li>
        </ul>
        <h3>A fila</h3>
        <p>
          Se o outro servidor não atende, a mensagem fica na fila e o seu tenta de novo, cada vez com menos pressa. Depois de
          alguns dias, ele desiste e avisa você.
        </p>
        <h3>Dois tipos de não</h3>
        <p>
          Um código que começa com <strong>4</strong> é passageiro: vale tentar mais tarde. Um que começa com{" "}
          <strong>5</strong> é definitivo, e a mensagem volta na hora.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O servidor da Bia está no ar ou não, sem recusas passageiras. A conversa não mostra o STARTTLS nem as conferências
          contra spam. Os intervalos dobram a partir de 30 minutos, até 4 horas; cada servidor real escolhe os seus.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Comandos</h3>
        <FactTable rows={SMTP_COMMANDS} />
        <h3>Respostas</h3>
        <FactTable rows={SMTP_CODES} />
        <h3>Envelope e carta</h3>
        <p>
          O remetente do <code>MAIL FROM</code> é o do envelope. O <code>From</code> que você lê fica dentro da mensagem, e o
          SMTP não compara os dois. É por essa brecha que passam os remetentes falsos.
        </p>
        <h3>Quem pode usar este domínio</h3>
        <FactTable rows={SENDER_CHECKS} />
        <h3>Empurrar e puxar</h3>
        <p>
          O SMTP empurra: quem tem a mensagem abre a conexão. O HTTP e o IMAP puxam: quem quer a informação é que pede. Por
          isso o último trecho, até o celular, não é SMTP.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Um servidor em poucas linhas</h3>
        <p>
          O programa faz os dois papéis, e nada sai do seu computador. Troque <code>bia</code> por <code>bai</code> para ver
          a recusa:
        </p>
        <CodeBlock file="correio.py" code={serverExample} />
        <h3>A mensagem por dentro</h3>
        <p>
          O SMTP nasceu para texto. Um anexo viaja como letras, em Base64, e o padrão MIME diz onde começa cada parte:
        </p>
        <CodeBlock file="mensagem.py" code={messageExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Portas</h3>
        <FactTable rows={MAIL_PORTS} />
        <h3>Limites e prazos</h3>
        <FactTable rows={MAIL_LIMITS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 2.4 e 8.5</li>
          <li>Forouzan, 4ª ed.: seção 26.2</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc5321">RFC 5321</a>, o SMTP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc5322">RFC 5322</a>, o formato da mensagem
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9051">RFC 9051</a>, o IMAP
          </li>
        </ul>
      </>
    ),
  },
]
