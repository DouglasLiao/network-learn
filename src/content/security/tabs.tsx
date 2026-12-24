import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import caesarExample from "./examples/cesar.py"
import tlsExample from "./examples/conexao_tls.py"
import rulesExample from "./examples/regras.sh"
import rsaExample from "./examples/rsa_pequeno.py"
import { FIREWALL_KINDS, KEY_CHOICES, SPECS } from "./facts"

export const SECURITY_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          São duas proteções diferentes. O firewall decide <strong>o que entra e sai</strong> de uma rede. A criptografia
          protege <strong>o que já está viajando</strong> por redes que não são suas.
        </p>
        <h3>Como o firewall decide</h3>
        <ul>
          <li>As regras são lidas de cima para baixo, e a primeira que servir decide.</li>
          <li>Aqui, o que nenhuma regra citar é bloqueado. Nem todo firewall vem assim, mas é o que se recomenda: um esquecimento barra em vez de abrir.</li>
          <li>Cada regra deve liberar só o necessário: quem, para onde e em qual porta.</li>
        </ul>
        <h3>O problema das respostas</h3>
        <p>
          Quando um funcionário abre um site, a resposta chega de fora. Uma regra que libere tudo o que vem de fora para ele
          também libera os ataques. Um firewall com estado resolve isso: anota a conexão que saiu e aceita só a resposta
          dela.
        </p>
        <h3>Com a mesma chave ou com duas</h3>
        <ul>
          <li>
            <strong>Simétrica:</strong> a mesma chave fecha e abre. É rápida, mas Alice e Bob precisam combiná-la sem que Eva
            ouça.
          </li>
          <li>
            <strong>Assimétrica:</strong> cada um tem um par. A pública pode ser espalhada, e só a privada abre o que ela
            fechou. Resolve a combinação, mas exige milhares de vezes mais contas.
          </li>
        </ul>
        <h3>A assinatura digital</h3>
        <p>
          Alice aplica a chave privada, que só ela tem. Quem conferir com a chave pública dela sabe duas coisas: foi Alice, e
          nada mudou. Só vale se a chave for mesmo de Alice, e é isso que um <strong>certificado</strong> atesta. Assinar não
          esconde a mensagem.
        </p>
        <h3>O que o HTTPS garante</h3>
        <ul>
          <li>
            <strong>Sigilo:</strong> quem está no caminho não lê o conteúdo.
          </li>
          <li>
            <strong>Integridade:</strong> uma alteração no caminho é percebida.
          </li>
          <li>
            <strong>Autenticidade:</strong> o certificado prova que o servidor é dono daquele nome.
          </li>
        </ul>
        <p>
          Ele não esconde os endereços, os tamanhos e, em geral, nem o nome do site. E um site falso também pode ter HTTPS: o
          cadeado diz com quem você fala, não se essa pessoa é honesta.
        </p>
        <h3>O que o simulador simplifica</h3>
        <p>
          O espião controla um roteador do caminho. Cada conversa aparece como um só pacote, e as respostas do servidor da
          empresa não são mostradas. As cores separam ataque de tráfego legítimo para você; o firewall não tem essa
          informação.
        </p>
        <p>
          As chaves RSA daqui têm 12 e 13 bits, e cada byte é cifrado sozinho. Dá para ver a conta, mas também para
          quebrá-la num instante. Sistemas reais usam chaves de 2048 bits e misturam valores aleatórios a cada mensagem.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>Que chave usar</h3>
        <p>Alice quer escrever para Bob. A escolha da chave muda o que ela consegue:</p>
        <FactTable rows={KEY_CHOICES} />
        <h3>O RSA em quatro passos</h3>
        <ol>
          <li>Bob escolhe dois primos, p e q, e publica n = p × q junto com um número e.</li>
          <li>Com p e q ele calcula d, a parte privada. Só com n, seria preciso descobrir os primos.</li>
          <li>
            Alice cifra cada número m com <code>c = mᵉ mod n</code>.
          </li>
          <li>
            Bob volta com <code>m = cᵈ mod n</code>.
          </li>
        </ol>
        <h3>Hash: a impressão digital dos dados</h3>
        <p>
          Uma função de hash, como o SHA-256, resume qualquer arquivo em 256 bits. Mudar uma letra muda o resumo inteiro, e
          ninguém sabe montar outro arquivo com o mesmo resumo. Por isso assina-se o hash, e não a mensagem toda.
        </p>
        <p>
          O TLS junta tudo: chave pública para começar a conversa e provar quem é o servidor, e chave simétrica para os dados.
        </p>
        <h3>A abertura do TLS 1.3</h3>
        <ol>
          <li>O cliente envia as cifras que aceita e a sua parte de um cálculo de chave.</li>
          <li>O servidor responde com a parte dele. Os dois chegam à mesma chave, que nunca passa pela rede.</li>
          <li>O servidor envia o certificado e uma assinatura, já cifrados.</li>
          <li>O cliente confere se o certificado vale para aquele nome e foi assinado por uma autoridade em que ele confia.</li>
          <li>Cada lado envia um resumo de toda a conversa, o Finished. Se alguém a alterou no caminho, a conexão para aí.</li>
        </ol>
        <p>Esse cálculo é o Diffie-Hellman. Um espião vê as duas partes trocadas e, mesmo assim, não consegue obter a chave.</p>
        <h3>Tipos de firewall</h3>
        <FactTable rows={FIREWALL_KINDS} />
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>Quebrar César</h3>
        <p>São só 25 chaves. Um programa testa todas e procura uma palavra conhecida:</p>
        <CodeBlock file="cesar.py" code={caesarExample} />
        <p>Uma chave de 128 bits tem 3 × 10³⁸ possibilidades. A mesma ideia levaria mais que a idade do universo.</p>
        <h3>O RSA do simulador</h3>
        <CodeBlock file="rsa_pequeno.py" code={rsaExample} />
        <h3>TLS de verdade</h3>
        <p>Uma conexão TLS em Python, com a versão, a cifra e a validade do certificado:</p>
        <CodeBlock file="conexao_tls.py" code={tlsExample} />
        <p>
          O contexto padrão confere o certificado e o nome, e recusa a conexão se algo estiver errado. Desligar essa
          verificação para fazer um erro sumir devolve ao espião a chance de se passar pelo servidor.
        </p>
        <h3>Regras num servidor Linux</h3>
        <p>A mesma política do simulador, para o servidor, com o ufw:</p>
        <CodeBlock file="regras.sh" code={rulesExample} />
        <p>O ufw já lembra conexões, então as respostas do que o servidor pede para fora entram sem regra própria.</p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <FactTable rows={SPECS} />
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: capítulo 8, seções 8.2, 8.3, 8.6 e 8.9</li>
          <li>Forouzan, 4ª ed.: capítulos 30 a 32</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc9846">RFC 9846</a>, o TLS 1.3
          </li>
        </ul>
      </>
    ),
  },
]
