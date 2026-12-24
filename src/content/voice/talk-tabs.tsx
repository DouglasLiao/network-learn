import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import waitExample from "./examples/espera.py"
import { HIDING_WAYS, PLAYOUT_NUMBERS, PLAYOUT_TERMS } from "./facts"

export const TALK_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Em Transporte, você escolheu a espera antes de a ligação começar. Mas a rede muda no meio da conversa. Uma espera fixa
          boa para a calma corta a fala na tempestade, e uma boa para a tempestade atrasa tudo o tempo todo.
        </p>
        <h3>Medir para decidir</h3>
        <p>
          O telefone compara a hora de cada pacote com a hora em que ele chegou. Guarda duas médias: o <strong>atraso</strong> e
          o <strong>desvio</strong>, que é quanto cada atraso foge da média. A espera é a média mais alguns desvios de margem.
        </p>
        <h3>Mudar só no silêncio</h3>
        <p>
          Esticar a espera no meio de uma palavra deixaria um buraco nela. Entre duas frases, uma pausa um pouco maior ou menor
          passa despercebida. O preço é reagir com atraso: a primeira frase depois da piora ainda sofre.
        </p>
        <h3>Quanto lembrar</h3>
        <p>
          Com memória curta, a média segue a rede depressa, mas se assusta com qualquer pacote. Com memória longa, é estável e
          demora a aprender, e depois demora a esquecer.
        </p>
        <h3>Disfarçar o que falta</h3>
        <p>
          A fala muda pouco em 20 ms. Repetir o último pedaço engana o ouvido, se a falta for curta. Quando vários pacotes
          seguidos somem, não há de onde copiar uma sílaba.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          A rede muda de uma frase para outra, e as frases têm todas o mesmo tamanho. O disfarce vale para 2 pacotes seguidos,
          um limite escolhido por nós. Os relógios dos dois lados estão certos; na prática, só importa a diferença entre um
          atraso e outro. Telefones atuais também esticam e encolhem o som no meio da fala.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>A conta de cada pacote</h3>
        <pre tabIndex={0}>
          <code>
            {`d = (1 − u) × d + u × (r − t)
v = (1 − u) × v + u × |r − t − d|`}
          </code>
        </pre>
        <h3>A conta de cada frase</h3>
        <pre tabIndex={0}>
          <code>{"espera = d + K × v"}</code>
        </pre>
        <FactTable rows={PLAYOUT_TERMS} />
        <p>É a mesma ideia com que o TCP calcula quanto esperar por uma confirmação.</p>
        <h3>Como saber que é outra frase</h3>
        <p>
          No silêncio, muitos telefones não mandam nada. O carimbo de tempo salta, o número não, e o bit M do RTP marca o
          primeiro pacote da fala. Se o número também saltou, houve perda.
        </p>
        <h3>Dois disfarces</h3>
        <FactTable rows={HIDING_WAYS} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>A espera, frase por frase</h3>
        <p>
          O programa faz a conta do livro sobre cinco frases. Repare na primeira frase ruim, que ninguém ouve, e em como a
          espera demora a descer quando a rede melhora:
        </p>
        <CodeBlock file="espera.py" code={waitExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Números de referência</h3>
        <FactTable rows={PLAYOUT_NUMBERS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 7.3.2 e 7.3.3</li>
          <li>Forouzan, 4ª ed.: seção 29.5</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc3550">RFC 3550</a>, o carimbo de tempo e a medida da variação
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc3551">RFC 3551</a>, o bit M na voz
          </li>
        </ul>
      </>
    ),
  },
]
