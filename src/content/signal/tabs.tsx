import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import CodeComparison from "@/components/signal/CodeComparison"

import pythonExample from "./examples/limite_de_shannon.py"
import { FORMULAS, MEDIA, MODULATIONS, SPECS } from "./facts"

export const SIGNAL_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          A camada física leva bits de uma ponta à outra de um meio. Ela não sabe o que eles significam. Seu trabalho é
          transformá-los em tensão, luz ou rádio, e fazer o caminho de volta na chegada.
        </p>
        <h3>O que estraga um sinal</h3>
        <ul>
          <li>
            <strong>Atenuação:</strong> o sinal perde força com a distância.
          </li>
          <li>
            <strong>Ruído:</strong> o calor e os aparelhos por perto somam variações aleatórias.
          </li>
          <li>
            <strong>Distorção:</strong> o meio trata cada frequência de um jeito, e a forma do sinal muda.
          </li>
        </ul>
        <p>
          O que importa é a relação entre sinal e ruído. Amplificar não basta, porque o ruído cresce junto. O repetidor
          faz diferente: lê os bits e cria um sinal novo.
        </p>
        <h3>Mais níveis, mais bits</h3>
        <p>
          Com quatro níveis de tensão, cada um vale dois bits, e a taxa dobra. O preço é que os níveis ficam mais próximos, e
          um ruído menor já confunde.
        </p>
        <h3>Do som aos números</h3>
        <p>
          Voz e música são contínuas. Para virarem bits, alguém mede o sinal muitas vezes por segundo. O teorema de Nyquist
          diz quantas: mais de duas medidas por ciclo da maior frequência. Com menos, outra onda, mais lenta, passa pelos
          mesmos pontos, e ninguém percebe a troca.
        </p>
        <h3>Dois atrasos diferentes</h3>
        <p>
          O atraso de <strong>transmissão</strong> é o tempo para pôr todos os bits no cabo, e depende da taxa. O de{" "}
          <strong>propagação</strong> é o tempo de viagem, e depende da distância. Contratar uma internet mais rápida
          diminui só o primeiro.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          A perda por metro é exagerada, para o efeito caber em 200 m. O sinal tem cantos retos, sem a distorção de um cabo
          real, e o destinatário sabe exatamente quando medir cada símbolo. Na modulação, o canal só soma ruído, e cada hertz leva
          um símbolo por segundo.
        </p>
      </>
    ),
  },
  {
    id: "sinais",
    label: "Sinais",
    content: (
      <>
        <h3>De bits para tensão</h3>
        <ul>
          <li>
            <strong>NRZ:</strong> um nível para cada valor. É simples, mas uma sequência longa de bits iguais não tem
            mudanças, e o destinatário pode perder a contagem.
          </li>
          <li>
            <strong>Manchester:</strong> sempre muda no meio do bit, o que mantém os relógios acertados. Em troca, gasta dois
            símbolos por bit.
          </li>
          <li>
            <strong>PAM-4:</strong> quatro níveis, dois bits por símbolo. Níveis vizinhos diferem em um só bit, para que o
            engano mais comum estrague apenas um.
          </li>
        </ul>
        <h3>Codificação de blocos</h3>
        <p>
          Outra saída para as sequências longas é trocar cada bloco de bits por um maior, escolhido para ter mudanças. No
          4B/5B, <code>0000</code> vira <code>11110</code>. Custa 25% a mais de símbolos, contra 100% do Manchester. A
          Ethernet de 1 Gb/s em fibra usa 8B/10B.
        </p>
        <h3>Modulação: bits numa onda</h3>
        <p>Rádio e TV a cabo não aceitam níveis de tensão parados. Os bits mudam uma onda que já está no ar:</p>
        <FactTable rows={MODULATIONS} />
        <p>
          Cada combinação de fase e amplitude é um ponto da <strong>constelação</strong>. Mais pontos levam mais bits, e ficam
          mais perto uns dos outros. Por isso o Wi-Fi troca de modulação quando você se afasta do roteador.
        </p>
        <h3>Dois limites de velocidade</h3>
        <ol>
          <li>
            <strong>Nyquist:</strong> numa banda de B hertz cabem até 2B símbolos por segundo. Com L níveis, a taxa máxima é{" "}
            <code>2B × log₂ L</code>.
          </li>
          <li>
            <strong>Shannon:</strong> com ruído, a taxa sem erros não passa de <code>B × log₂(1 + S/N)</code>, seja qual for o
            número de níveis.
          </li>
        </ol>
        <p>
          No experimento do cabo, B vale 1 MHz. Por isso o NRZ leva 2 Mb/s, o PAM-4 leva 4 Mb/s e o Manchester, 1 Mb/s.
        </p>
        <h3>Por onde o sinal passa</h3>
        <FactTable rows={MEDIA} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Um byte, dois códigos</h3>
        <p>
          O mesmo byte, <code>01001011</code>. No NRZ, os dois 1 do fim formam um nível só. No Manchester, todo bit tem uma
          mudança no meio, e o sinal muda o dobro de vezes:
        </p>
        <CodeComparison />
        <h3>O limite em Python</h3>
        <p>O limite de Shannon para uma linha telefônica e para um canal de Wi-Fi com bom sinal:</p>
        <CodeBlock file="limite_de_shannon.py" code={pythonExample} />
        <p>
          O resultado do telefone explica por que os modems discados pararam perto de 33,6 kb/s. Os de 56 kb/s só foram
          possíveis porque um lado da ligação já era digital.
        </p>
        <p>
          O Wi-Fi atual passa de 166 Mb/s porque usa canais mais largos e várias antenas ao mesmo tempo, não porque quebrou
          o limite.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Fórmulas</h3>
        <FactTable rows={FORMULAS} />
        <h3>Números para guardar</h3>
        <FactTable rows={SPECS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 1.2.2 e 1.4</li>
          <li>Forouzan, 4ª ed.: capítulos 3, 4 e 5, e o 7 para os meios</li>
        </ul>
      </>
    ),
  },
]
