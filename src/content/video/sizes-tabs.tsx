import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import sizeExample from "./examples/tamanhos.py"
import { PADDING_COSTS, PADDING_PLACES, VISIBLE_FACTS } from "./facts"

export const SIZES_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          A cifra esconde o que há dentro de cada parte, mas não o tamanho dela. E o tamanho conta uma história: uma cena agitada
          pesa mais que uma parada. A sequência de tamanhos funciona como uma <strong>impressão digital</strong> do filme.
        </p>
        <h3>Como se reconhece</h3>
        <p>
          Quem está no caminho baixa antes os filmes que quer reconhecer e anota os tamanhos. Depois, compara. Não quebra cifra
          nenhuma: só elimina os filmes que não batem.
        </p>
        <h3>Como se defende</h3>
        <p>
          Com <strong>enchimento</strong>: bytes inúteis que arredondam cada parte. Arredondar pouco deixa filmes parecidos
          iguais por mais tempo, mas uma sequência longa ainda separa quase todos. Só tamanhos iguais escondem de vez, e isso
          custa caro.
        </p>
        <h3>Por que importa</h3>
        <p>
          O que alguém assiste pode revelar saúde, religião ou política. Saber o que a cifra não esconde ajuda a escolher
          proteções e a desconfiar de promessas.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Os filmes e os tamanhos são inventados, e o catálogo só tem quatro. Todos têm uma só qualidade e a mesma duração, e
          quem observa sabe onde cada parte começa e que enchimento foi usado. Na prática, a qualidade muda, e o número de partes
          também denuncia.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>O que o HTTPS esconde</h3>
        <FactTable rows={VISIBLE_FACTS} />
        <h3>Onde pôr o enchimento</h3>
        <FactTable rows={PADDING_PLACES} />
        <h3>A própria norma avisa</h3>
        <p>
          O apêndice F.3 da RFC 9846, do TLS 1.3, trata da análise de tráfego. Ele cita como caso fácil um servidor de vídeo com
          um acervo fixo, e lembra que o protocolo oferece o enchimento, mas não uma defesa pronta.
        </p>
        <h3>E uma VPN?</h3>
        <p>
          Ela tira do provedor o endereço do servidor, mas os tamanhos continuam lá, agora misturados com o resto do que você
          faz. Quem opera a VPN passa a ocupar o lugar de quem observa.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Eliminar suspeitos</h3>
        <p>
          O programa simula alguém que assiste a “farol”. Com três enchimentos, mostra quanto se gasta a mais e que filmes ainda
          servem depois de cada parte:
        </p>
        <CodeBlock file="tamanhos.py" code={sizeExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>O preço do enchimento, neste catálogo</h3>
        <FactTable rows={PADDING_COSTS} />
        <p>As partes têm 4 s e de 1,1 a 3,9 MB. Os cabeçalhos somam até 1% ao que passa pela rede.</p>
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 7.2.3 e 8.6</li>
          <li>Forouzan, 4ª ed.: seção 32.2</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9846">RFC 9846</a>, o TLS 1.3: seção 5.4 e apêndice F.3
          </li>
        </ul>
      </>
    ),
  },
]
