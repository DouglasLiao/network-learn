import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import frameExample from "./examples/quadros.py"
import { FRAME_FACTS, FRAME_SIZES } from "./facts"

export const FRAMES_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Um segundo de filme tem 24 imagens quase iguais. Guardar todas inteiras seria desperdício. O vídeo guarda poucas
          inteiras e, nas outras, só o que mudou.
        </p>
        <h3>Três tipos de quadro</h3>
        <FactTable rows={FRAME_FACTS} />
        <h3>A ordem se embaralha</h3>
        <p>
          Um B precisa de um quadro que só aparece depois dele. Por isso o arquivo traz primeiro o I ou P seguinte, e a TV guarda
          essa imagem até chegar a vez dela.
        </p>
        <h3>O erro se espalha</h3>
        <p>
          Quem se apoia num quadro ruim também sai ruim. Um I estragado leva o grupo inteiro. Um B não leva ninguém. O próximo I
          limpa tudo.
        </p>
        <h3>Quantos I usar</h3>
        <p>
          Com poucos, o arquivo encolhe, mas um erro dura mais, e pular para o meio obriga a abrir mais quadros. Com muitos, é o
          contrário.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O trecho tem só um segundo, e cada tipo, um tamanho fixo. Aqui um B nunca serve de apoio a outro quadro, mas formatos
          mais novos permitem isso. E uma TV de verdade tenta disfarçar o erro, por exemplo repetindo a imagem anterior.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Grupos fechados</h3>
        <p>
          Cada grupo começa num I e, aqui, não depende de nenhum outro. É o que permite cortar o vídeo em partes: se a parte
          começa num I, a TV pode trocar de qualidade ou pular para ela sem ter as anteriores.
        </p>
        <h3>O que acontece num pulo</h3>
        <ol>
          <li>O tocador acha a parte que contém o momento pedido.</li>
          <li>Abre o I do começo do grupo.</li>
          <li>Segue de P em P até perto do ponto.</li>
          <li>Só então mostra a imagem pedida.</li>
        </ol>
        <h3>Por que aqui se reenvia</h3>
        <p>
          Num vídeo guardado, o TCP repõe o que se perde, e a reserva dá tempo para isso. O estrago desta lição aparece em
          transmissões por UDP, em chamadas de vídeo e em arquivos corrompidos. Quando é preciso perder algo, perder um B dói
          menos.
        </p>
        <h3>Uma chamada quase não usa B</h3>
        <p>Esperar o quadro seguinte para montar o atual aumenta o atraso. Num filme ninguém nota. Numa conversa, sim.</p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>A ordem de um grupo</h3>
        <p>
          O programa descobre em que ordem abrir um grupo de 12 quadros e quantas imagens se perdem com um I, um P ou um B
          estragado:
        </p>
        <CodeBlock file="quadros.py" code={frameExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Valores do simulador</h3>
        <FactTable rows={FRAME_SIZES} />
        <p>
          São valores inventados, mas na ordem comum: o I é o mais pesado, e o B, o mais leve. Os tamanhos reais dependem da cena
          e do formato.
        </p>
        <h3>Para aprofundar</h3>
        <ul>
          <li>Forouzan, 4ª ed.: seção 29.2, na parte sobre MPEG</li>
          <li>Kurose e Ross, 6ª ed.: seção 7.1.1</li>
        </ul>
      </>
    ),
  },
]
