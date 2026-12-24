import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import stunExample from "./examples/stun.py"
import { NAT_KINDS, PATH_TOOLS, SECURITY_NUMBERS, SRTP_VIEW } from "./facts"

export const VOICE_SECURITY_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Uma ligação tem dois problemas de segurança opostos: deixar entrar a voz de quem você chamou e não deixar que outros
          a ouçam.
        </p>
        <h3>A voz que não entra</h3>
        <p>
          Em casa, o telefone tem um endereço privado, e o roteador troca esse endereço na saída. É o <strong>NAT</strong>. Ele
          só deixa entrar resposta a algo que saiu. A voz do Beto chega sem ter sido pedida, e fica do lado de fora.
        </p>
        <h3>Abrir a porta por dentro</h3>
        <ul>
          <li>
            <strong>STUN:</strong> um servidor conta por qual endereço e porta o mundo enxerga você.
          </li>
          <li>
            <strong>Falar primeiro:</strong> seu pacote pode ser barrado lá, mas abre a sua porta para a resposta.
          </li>
          <li>
            <strong>TURN:</strong> se nada disso der certo, um servidor repassa a voz.
          </li>
        </ul>
        <h3>A voz que escapa</h3>
        <p>
          O RTP não esconde nada: quem copia os pacotes toca a conversa. O <strong>SRTP</strong> cifra o som. Endereços,
          número, hora e tamanho continuam à vista, e com taxa variável o tamanho acompanha o ritmo da fala.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          Cada telefone usa só o endereço do convite. O ICE testa vários ao mesmo tempo, e pode aproveitar o endereço de onde
          a voz chega. As portas não vencem. O servidor é um só para tudo. Na escuta, o som tem 8 amostras por pacote, a cifra
          usa HMAC-SHA1 no lugar do AES, e o ritmo das frases foi exagerado. Reconhecer uma fala livre é bem mais difícil.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Dois jeitos de abrir portas</h3>
        <FactTable rows={NAT_KINDS} />
        <p>
          Nos dois, a resposta só entra se vier de um endereço para o qual o telefone já mandou algo. Outros NATs são menos
          rigorosos.
        </p>
        <h3>Ferramentas para se alcançar</h3>
        <FactTable rows={PATH_TOOLS} />
        <h3>O que o SRTP protege</h3>
        <FactTable rows={SRTP_VIEW} />
        <h3>De onde vem a chave</h3>
        <p>
          O SRTP não combina a chave. No <strong>DTLS-SRTP</strong>, usado pelas ligações no navegador, os dois lados a
          combinam pelo próprio caminho da voz. Outra saída é levá-la no convite, que então também precisa ir cifrado.
        </p>
        <h3>Esconder o ritmo</h3>
        <p>
          A RFC 6562 pede que mensagens gravadas e conversas muito sigilosas não usem taxa variável. Completar todos os pacotes
          até um tamanho igual também resolve, ao custo de mais banda.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Perguntar ao STUN quem eu sou</h3>
        <p>
          O programa monta a pergunta de 20 bytes, faz o papel do servidor e lê a resposta. O endereço vai misturado com uma
          marca fixa (XOR), porque alguns roteadores trocavam qualquer endereço que achassem dentro do pacote:
        </p>
        <CodeBlock file="stun.py" code={stunExample} />
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>Portas, tamanhos e prazos</h3>
        <FactTable rows={SECURITY_NUMBERS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 4.4.2 (NAT), 7.3.4 (repasse no Skype) e 8.2</li>
          <li>Forouzan, 4ª ed.: seção 19.1 (NAT)</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc3711">RFC 3711</a>, o SRTP, e{" "}
            <a href="https://www.rfc-editor.org/rfc/rfc5764">RFC 5764</a>, o DTLS-SRTP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc4787">RFC 4787</a>, como um NAT deve tratar o UDP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc6562">RFC 6562</a>, taxa variável com SRTP
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8489">RFC 8489</a>, o STUN;{" "}
            <a href="https://www.rfc-editor.org/rfc/rfc8656">RFC 8656</a>, o TURN;{" "}
            <a href="https://www.rfc-editor.org/rfc/rfc8445">RFC 8445</a>, o ICE
          </li>
        </ul>
      </>
    ),
  },
]
