import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import outageExample from "./examples/tcp_em_tcp.py"
import { STACK_NUMBERS, STACKED_LAYERS } from "./facts"

export const STACK_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Seus downloads usam <strong>TCP</strong>, dentro do túnel ou fora dele. A dúvida é o que leva o túnel. Sobre{" "}
          <strong>UDP</strong>, cada pacote vai por conta própria. Sobre TCP, há um TCP dentro de outro.
        </p>
        <h3>O que dá errado</h3>
        <ul>
          <li>
            <strong>Freio único:</strong> o TCP desacelera a cada perda. Se o túnel é um TCP só, todos os downloads desaceleram
            juntos.
          </li>
          <li>
            <strong>Fila única:</strong> uma parte perdida segura as que vêm atrás, mesmo as de outros downloads.
          </li>
          <li>
            <strong>Trabalho em dobro:</strong> o download não vê a perda, só a demora. Cansa de esperar e reenvia o que ainda
            está na fila.
          </li>
        </ul>
        <h3>Quando faz pouca diferença</h3>
        <p>
          Sem perdas, os dois túneis quase empatam. Com um download só também: em vez de um TCP frear, freia o outro. O estrago
          cresce com perdas e vários downloads.
        </p>
        <h3>Por que alguém usa</h3>
        <p>Algumas redes barram o UDP. Nelas, um túnel sobre TCP é melhor que nenhum.</p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Os downloads já estão abertos, as confirmações nunca se perdem e a fila para entrar na rede não tem limite. Os dois TCPs
          seguem as regras clássicas. Sistemas atuais têm defesas que reduzem o reenvio à toa, como SACK e F-RTO. As perdas saem
          sempre do mesmo sorteio. Na cena, a travessia aparece mais longa do que é.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Três andares</h3>
        <FactTable rows={STACKED_LAYERS} />
        <h3>Dois relógios que não se falam</h3>
        <p>
          Cada TCP mede quanto a confirmação costuma demorar e espera um pouco mais que isso. Quando o túnel para e reenvia, o
          download só percebe um atraso. Se o atraso passa da espera dele, ele também reenvia.
        </p>
        <p>
          O túnel não sabe que a cópia é inútil. Ela entra na fila, ocupa a rede e atrasa ainda mais o resto.
        </p>
        <h3>O que diz a norma</h3>
        <p>
          O IPsec pode ir sobre TCP, mas só quando não há como ir direto nem sobre UDP. O WireGuard usa apenas UDP. O OpenVPN
          aceita os dois.
        </p>
        <h3>O segmento encolhe</h3>
        <p>
          O TCP combina o tamanho dos segmentos na abertura. Dentro do túnel ele precisa ser menor, para sobrar lugar para o
          embrulho.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Uma queda, contada duas vezes</h3>
        <p>
          A rede cai por alguns segundos, e um download insiste na mesma parte. Sobre UDP, as tentativas feitas na queda se
          perdem. Sobre TCP, o túnel guarda todas e entrega uma por uma:
        </p>
        <CodeBlock file="tcp_em_tcp.py" code={outageExample} />
        <p>No programa, os dois TCPs começam a contar juntos e esperam sempre os mesmos tempos.</p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Números do TCP no túnel</h3>
        <FactTable rows={STACK_NUMBERS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 3.5.3, 3.5.4 e 3.7</li>
          <li>Forouzan, 4ª ed.: seções 23.3, 24.3 e 24.4</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9329">RFC 9329</a>, o IPsec sobre TCP, com os riscos na seção 9.1
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc6298">RFC 6298</a>, a espera antes do reenvio
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc5681">RFC 5681</a>, o controle de congestionamento
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc6582">RFC 6582</a>, a recuperação de várias perdas
          </li>
        </ul>
      </>
    ),
  },
]
