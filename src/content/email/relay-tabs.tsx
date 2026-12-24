import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import repeatedExample from "./examples/repetida.py"
import { CUT_MOMENTS, RELAY_NUMBERS, TWO_YESES } from "./facts"

export const RELAY_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          A mensagem não viaja por uma conexão só. Há uma do seu computador ao seu servidor, e <strong>outra</strong>, aberta
          depois, até o servidor da Bia. Cada uma termina no fim do seu trecho.
        </p>
        <h3>De quem é a mensagem</h3>
        <p>
          Em cada instante, alguém responde por ela. Quem envia só a esquece ao ouvir <strong>250</strong>, a resposta ao ponto
          final. Por isso uma queda no meio do envio não a faz sumir.
        </p>
        <h3>O instante perigoso</h3>
        <p>
          Entre o ponto final e o 250, quem recebe já guardou a mensagem, e quem envia ainda não sabe. Se a conexão cai aí, os
          dois têm cópia. A segunda entrega é uma repetição.
        </p>
        <h3>O TCP não resolve sozinho</h3>
        <p>
          O TCP reenvia o que se perde <em>dentro</em> de uma conexão. Quando ela cai de vez, ele não diz ao programa até onde o
          outro lado leu. Essa conta é do SMTP.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          A conversa está encurtada: sem EHLO, sem senha, sem TLS e com dois comandos numa linha. O corte leva junto a próxima
          linha. Quem falha espera sempre 30 minutos e, na segunda vez, usa outra conexão. A caixa da Bia mostra todas as
          cópias; alguns servidores reais reconhecem a repetida e a escondem.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Dois tipos de sim</h3>
        <FactTable rows={TWO_YESES} />
        <h3>Se cair</h3>
        <FactTable rows={CUT_MOMENTS} />
        <h3>Por que repetir</h3>
        <p>
          Sem ouvir o 250, há duas apostas. Supor que chegou pode perder a mensagem. Supor que não chegou pode repeti-la. O SMTP
          fica com a segunda.
        </p>
        <h3>Como reconhecer a cópia</h3>
        <p>
          O cabeçalho <code>Message-ID</code> é único para cada mensagem, e uma cópia traz o mesmo. Quem recebe pode comparar e
          mostrar uma só.
        </p>
        <h3>Responder depressa</h3>
        <p>
          Quanto mais o servidor demora entre o ponto e o 250, maior a chance de cópia. Por isso a recomendação é guardar,
          responder e só depois fazer o trabalho demorado.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Uma mensagem, duas cópias</h3>
        <p>
          Este servidor guarda a primeira mensagem e cai sem responder. O programa que envia faz o certo, tenta de novo, e a
          caixa fica com duas. Nada sai do seu computador:
        </p>
        <CodeBlock file="repetida.py" code={repeatedExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Esperas do SMTP</h3>
        <p>São os mínimos recomendados. Cada um só vale para o seu momento da conversa.</p>
        <FactTable rows={RELAY_NUMBERS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 2.4.1 e 3.5</li>
          <li>Forouzan, 4ª ed.: seções 23.3 e 26.2</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc5321">RFC 5321</a>, o SMTP: seções 4.5.3.2, 4.5.4 e 6.1
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc1047">RFC 1047</a>, sobre mensagens repetidas
          </li>
        </ul>
      </>
    ),
  },
]
