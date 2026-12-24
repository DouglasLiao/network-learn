import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import listExample from "./examples/lista.py"
import { DASH_CLUES, DASH_PIECES, DASH_VS_HLS, VIDEO_RATES } from "./facts"

export const PLAYER_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          O vídeo é cortado em partes de poucos segundos, e cada parte existe em várias qualidades. Assistir é pedir uma parte
          depois da outra, por <strong>HTTP</strong>, como se fossem arquivos de uma página.
        </p>
        <h3>A escolha é do tocador</h3>
        <p>
          O servidor não sabe como está a sua rede. O tocador sabe: ele mede cada download e olha quanto já tem guardado. Com
          isso, escolhe a qualidade da próxima parte. É o que faz o <strong>DASH</strong>.
        </p>
        <h3>A reserva</h3>
        <p>
          As partes chegam antes da hora e ficam guardadas. A reserva cobre os segundos em que a rede piora. Quando ela acaba, o
          vídeo trava, por melhor que seja a imagem.
        </p>
        <h3>Por que não guardar o filme inteiro</h3>
        <p>
          Porque quase ninguém assiste em linha reta. Quem pula adiante ou desiste joga fora o que já baixou, e alguém pagou por
          esses dados.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          A rede muda só quando você manda, e sem perdas. As taxas são fixas, embora cenas agitadas pesem mais que as paradas.
          Cada tocador real tem a própria regra de escolha; a daqui usa até 80% da taxa medida, ou metade quando a reserva está
          baixa.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>As peças do DASH</h3>
        <FactTable rows={DASH_PIECES} />
        <h3>O que pesa na escolha</h3>
        <FactTable rows={DASH_CLUES} />
        <h3>Dois padrões parecidos</h3>
        <FactTable rows={DASH_VS_HLS} />
        <h3>Por que HTTP</h3>
        <p>
          Passa por quase todo firewall, serve-se de qualquer servidor de arquivos e aceita cópias pelo caminho. O servidor não
          guarda nada sobre quem assiste, então atende muita gente ao mesmo tempo.
        </p>
        <h3>Desistir no meio</h3>
        <p>
          Se a rede cai durante uma parte pesada, muitos tocadores abandonam o pedido e buscam a mesma parte mais leve. Perdem o
          que já veio, mas não travam.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Da lista aos pedidos</h3>
        <p>
          O programa lê uma lista reduzida, com três versões de um vídeo de 12 segundos. A cada parte, a rede medida é outra, e o
          pedido muda com ela:
        </p>
        <CodeBlock file="lista.py" code={listExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Taxas usadas no simulador</h3>
        <FactTable rows={VIDEO_RATES} />
        <p>São valores típicos. A taxa real depende do formato de compressão e da cena.</p>
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 7.2.2 e 7.2.3</li>
          <li>Forouzan, 4ª ed.: seção 29.3</li>
          <li>ISO/IEC 23009-1, o DASH</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8216">RFC 8216</a>, o HLS
          </li>
        </ul>
      </>
    ),
  },
]
