import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import checkExample from "./examples/remetente.py"
import { DMARC_POLICIES, IDENTITY_RECORDS, PROOFS, WHAT_BREAKS } from "./facts"

export const IDENTITY_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Numa carta de papel, qualquer um escreve qualquer remetente. No e-mail também. O SMTP nasceu sem conferir nada, e as
          provas vieram depois, publicadas no <strong>DNS</strong> por quem é dono do domínio.
        </p>
        <h3>Dois remetentes</h3>
        <p>
          O do <strong>envelope</strong> serve aos servidores e às devoluções. O <strong>De</strong>, dentro da carta, é o que a
          Bia lê. Nada no SMTP obriga os dois a combinar.
        </p>
        <h3>Três peças</h3>
        <ul>
          <li>
            <strong>SPF:</strong> que endereços IP podem enviar pelo domínio do envelope.
          </li>
          <li>
            <strong>DKIM:</strong> uma assinatura que viaja com a mensagem.
          </li>
          <li>
            <strong>DMARC:</strong> exige que uma das duas valha para o domínio do De, e diz o que fazer se não valer.
          </li>
        </ul>
        <h3>O que elas não provam</h3>
        <p>
          Elas dizem de que <em>domínio</em> a mensagem veio, não se ela é honesta. Um domínio parecido, registrado por Eva, passa
          em tudo. Ler o endereço com calma ainda é com você.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Os domínios têm de ser iguais; na regra usual, <code>news.casa.example</code> também valeria por{" "}
          <code>casa.example</code>. A assinatura cobre só o texto, quando a real cobre também cabeçalhos. O domínio da Eva sempre
          pede <code>none</code>. O servidor da Bia segue a política ao pé da letra; os reais pesam muitos outros sinais.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>O que cada um pergunta</h3>
        <FactTable rows={PROOFS} />
        <h3>O que fica no DNS</h3>
        <FactTable rows={IDENTITY_RECORDS} />
        <p>
          O <code>s1</code> é o seletor. A assinatura diz qual usar, e assim o domínio pode ter várias chaves.
        </p>
        <h3>O que quebra as provas</h3>
        <FactTable rows={WHAT_BREAKS} />
        <h3>Políticas</h3>
        <FactTable rows={DMARC_POLICIES} />
        <p>
          O caminho seguro é começar por <code>none</code>, ler os relatórios até achar todos os servidores que enviam em seu
          nome, e só então apertar.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>As contas de quem confere</h3>
        <p>
          Primeiro, Eva passa no SPF com o próprio domínio, e o DMARC percebe. Depois, uma linha a mais no texto muda o resumo
          que o DKIM assina:
        </p>
        <CodeBlock file="remetente.py" code={checkExample} />
        <h3>Nas suas mensagens</h3>
        <p>
          Procure “mostrar original” ou “ver cabeçalhos” no seu programa. A linha <code>Authentication-Results</code> traz o que
          o servidor concluiu.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Para aprofundar</h3>
        <p>As três peças são mais novas que os livros. A base delas, a assinatura digital, está neles.</p>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 8.3 e 8.5</li>
          <li>Forouzan, 4ª ed.: seções 26.2 e 31.5</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc7208">RFC 7208</a>, o SPF
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc6376">RFC 6376</a>, o DKIM
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9989">RFC 9989</a>, o DMARC. Em 2026, tomou o lugar da RFC 7489
          </li>
        </ul>
        <h3>Outras proteções</h3>
        <p>
          O TLS cifra cada trecho, mas os servidores do caminho leem a mensagem. Para que só a Bia a leia, é preciso cifrar de
          ponta a ponta, com PGP ou S/MIME.
        </p>
      </>
    ),
  },
]
