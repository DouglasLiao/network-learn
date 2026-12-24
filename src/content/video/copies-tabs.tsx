import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import copyExample from "./examples/cdn.py"
import { CHOICE_CLUES, COPY_NUMBERS, COPY_STEPS } from "./facts"

export const COPIES_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Um só servidor para o mundo todo ficaria longe de quase todos, mandaria os mesmos bytes milhões de vezes e, se caísse,
          levaria tudo junto. Uma <strong>CDN</strong> espalha servidores e guarda neles cópias do que é pedido.
        </p>
        <h3>A cópia nasce de um pedido</h3>
        <p>
          Se o servidor não tem o filme, busca na origem, entrega e guarda. Quem pede depois já encontra a cópia. Sem espaço, sai
          o filme que ninguém vê há mais tempo.
        </p>
        <h3>Quem escolhe é o DNS</h3>
        <p>
          A pergunta “qual é o endereço?” recebe uma resposta diferente em cada lugar. Se o servidor mais próximo está lotado ou
          caiu, a resposta aponta para outro.
        </p>
        <h3>O ponto cego</h3>
        <p>
          O DNS da CDN não vê você. Vê o <strong>resolvedor</strong> que perguntou. Se ele fica em outro país, a CDN escolhe um
          servidor bom para ele e ruim para você. Um remédio é o resolvedor avisar de que rede veio a pergunta.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O filme é tratado como uma peça só, embora seja guardado em partes. Conta-se o tempo até ele começar a chegar, sem a
          transmissão. Cada pedido refaz a pergunta ao DNS, que na prática vale por algum tempo. A cena alonga os trechos curtos.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Do clique ao servidor</h3>
        <FactTable rows={COPY_STEPS} />
        <p>O simulador junta os passos 2 e 3 em uma só pergunta.</p>
        <h3>O que pesa na escolha</h3>
        <FactTable rows={CHOICE_CLUES} />
        <h3>Avisar a rede de quem pergunta</h3>
        <p>
          A RFC 7871 descreve uma extensão do DNS em que o resolvedor envia parte do endereço de quem perguntou. A escolha
          melhora, e a privacidade piora: mais gente fica sabendo de onde veio a pergunta. Por isso só vai um pedaço do endereço.
        </p>
        <h3>Sem depender do DNS</h3>
        <p>
          Outra saída é o <strong>anycast</strong>: todos os servidores anunciam o mesmo endereço IP, e o roteamento entre
          provedores leva cada um ao mais próximo. Aí conta a rota de quem assiste, não a do resolvedor.
        </p>
        <h3>Copiar antes ou depois</h3>
        <p>
          O simulador só copia quando alguém pede. Uma CDN também pode enviar antes o que espera ser muito visto, em horas de
          pouco uso.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Escolher e descartar</h3>
        <p>
          O programa escolhe uma cópia pelo lugar do resolvedor. Depois, atende quatro pedidos com espaço para dois filmes:
        </p>
        <CodeBlock file="cdn.py" code={copyExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Valores do simulador</h3>
        <FactTable rows={COPY_NUMBERS} />
        <p>São valores inventados, mas plausíveis. Abrir a conexão custa duas idas e voltas, e pedir, mais uma.</p>
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 2.5 e 7.2.4</li>
          <li>Forouzan, 4ª ed.: capítulo 25, sobre o DNS</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc7871">RFC 7871</a>, a rede do cliente na pergunta ao DNS
          </li>
        </ul>
      </>
    ),
  },
]
