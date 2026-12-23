import type { Tab } from "@/components/lesson/Tabs";

const MEDIA = [
  ["Par trançado", "Barato e fácil de instalar. É o cabo de rede comum, com até 100 m por trecho."],
  ["Cabo coaxial", "Mais protegido contra interferência. Comum em TV a cabo."],
  ["Fibra óptica", "Leva luz. Perde muito pouco e ignora interferência elétrica. Liga cidades e continentes."],
  ["Rádio", "Dispensa cabos, mas divide o ar com todos e sofre com paredes e distância."],
];

const PYTHON_EXAMPLE = `from math import log2

def limite(banda_hz, sinal_ruido_db):
    razao = 10 ** (sinal_ruido_db / 10)
    return banda_hz * log2(1 + razao)

telefone = limite(3_100, 35)
wifi = limite(20e6, 25)

print(f"{telefone / 1e3:.0f} kb/s")  # 36 kb/s
print(f"{wifi / 1e6:.0f} Mb/s")      # 166 Mb/s`;

const SPECS = [
  ["Perda de 3 dB", "Metade da potência"],
  ["Perda de 10 dB", "Um décimo da potência"],
  ["Velocidade na fibra", "Cerca de 200.000 km/s"],
  ["Atraso na fibra", "5 ms a cada 1.000 km"],
  ["Cabo de par trançado", "Até 100 m por trecho"],
  ["Faixas do Wi-Fi", "2,4, 5 e 6 GHz"],
  ["Ethernet a 10 Mb/s", "Código Manchester"],
  ["Ethernet a 400 Gb/s", "PAM-4 em várias versões"],
];

export const PHYSICAL_TABS: readonly Tab[] = [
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
        <h3>Dois atrasos diferentes</h3>
        <p>
          O atraso de <strong>transmissão</strong> é o tempo para pôr todos os bits no cabo, e depende da taxa. O de{" "}
          <strong>propagação</strong> é o tempo de viagem, e depende da distância. Contratar uma internet mais rápida
          diminui só o primeiro.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          A perda por metro é exagerada, para o efeito caber em 200 m. O sinal tem cantos retos, sem a distorção de um cabo
          real, e o destinatário sabe exatamente quando medir cada símbolo.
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
          No simulador, B vale 1 MHz. Por isso o NRZ leva 2 Mb/s, o PAM-4 leva 4 Mb/s e o Manchester, 1 Mb/s.
        </p>
        <h3>Por onde o sinal passa</h3>
        <table>
          <tbody>
            {MEDIA.map(([name, text]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <p>O limite de Shannon para uma linha telefônica e para um canal de Wi-Fi com bom sinal:</p>
        <pre tabIndex={0}>
          <code>{PYTHON_EXAMPLE}</code>
        </pre>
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
        <table>
          <tbody>
            {SPECS.map(([name, value]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 1.2.2 e 1.4</li>
          <li>Forouzan, 4ª ed.: capítulos 3 a 7</li>
        </ul>
      </>
    ),
  },
];
