import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"

import secrecyExample from "./examples/sigilo.py"
import { SAE_STEPS, WHAT_EACH_HIDES } from "./facts"

export const PRIVACY_TABS: readonly Tab[] = [
  {
    id: "resumo",
    label: "Resumo",
    content: (
      <>
        <p>
          Quem está perto pode gravar tudo o que passa pelo ar. A questão é o que essa pessoa consegue ler, hoje ou daqui a um
          ano.
        </p>
        <h3>Gravar agora, ler depois</h3>
        <ul>
          <li>
            <strong>Rede aberta:</strong> nada é cifrado. Eva lê na hora.
          </li>
          <li>
            <strong>WPA2:</strong> fica fechado até ela saber a senha. Se ela gravou a sua entrada, refaz a chave e abre tudo.
          </li>
          <li>
            <strong>WPA3:</strong> cada visita usa segredos sorteados, que nunca são enviados. A senha não abre o passado. Isso
            se chama <strong>sigilo futuro</strong>.
          </li>
        </ul>
        <h3>A rede gêmea</h3>
        <p>
          O nome da rede não prova nada: qualquer roteador pode anunciar &ldquo;Casa&rdquo;. Se a rede é aberta, ou se Eva sabe a
          senha, o seu aparelho entra na dela sem perceber. Aí, a cifra do Wi-Fi termina em Eva.
        </p>
        <h3>A última barreira</h3>
        <p>
          O <strong>HTTPS</strong> vai do navegador até o site, por dentro de qualquer rede. Para fingir ser o banco, Eva
          precisaria de um certificado assinado por uma autoridade. Sem ele, o navegador avisa. Não ignore esse aviso.
        </p>
        <h3>O que fazer</h3>
        <ul>
          <li>Em casa, use WPA3, ou WPA2 com uma senha longa.</li>
          <li>Apague da memória do aparelho as redes abertas que você não usa mais.</li>
          <li>Na rua, digite senhas só em sites com HTTPS, ou use uma VPN.</li>
        </ul>
        <h3>O que o simulador simplifica</h3>
        <p>
          As chaves do WPA2 são as de verdade. Os números do WPA3 são pequenos: um computador comum os quebraria. A cifra dos
          dados é uma troca simples, e não o AES. O HTTPS aparece só pelo resultado.
        </p>
      </>
    ),
  },
  {
    id: "protocolo",
    label: "Protocolo",
    content: (
      <>
        <h3>A troca do WPA3 (SAE)</h3>
        <FactTable rows={SAE_STEPS} />
        <p>
          Depois dela, as quatro mensagens do WPA2 ainda acontecem. A diferença é que partem de uma chave nova a cada visita, e
          não de uma que só depende da senha.
        </p>
        <h3>Quem chega atrasado</h3>
        <p>
          Se Eva não gravou a entrada, a senha do WPA2 não basta. Mas ela pode forjar um aviso de desconexão, e o aparelho entra
          de novo sozinho. O WPA3 exige que esses avisos sejam autenticados.
        </p>
        <h3>Redes mistas</h3>
        <p>
          Muitos roteadores aceitam WPA2 e WPA3 ao mesmo tempo. Quem entra por WPA2 fica com as regras do WPA2.
        </p>
        <h3>E a rede aberta?</h3>
        <p>
          Existe uma versão que cifra sem pedir senha, a <strong>OWE</strong>. Ela para quem só escuta, mas não prova quem é o
          roteador. A rede gêmea continua possível.
        </p>
      </>
    ),
  },
  {
    id: "exemplo",
    label: "Exemplo",
    content: (
      <>
        <h3>A mesma senha, dois destinos</h3>
        <p>
          No WPA2, Eva repete a conta com o que ouviu. No WPA3, cada lado usa um segredo próprio, e os dois chegam ao mesmo
          valor. Eva, não:
        </p>
        <CodeBlock file="sigilo.py" code={secrecyExample} />
        <p>
          Descobrir <code>a</code> a partir do que foi enviado é o problema do logaritmo discreto. Com os números grandes de
          verdade, ninguém sabe resolvê-lo a tempo.
        </p>
      </>
    ),
  },
  {
    id: "especificacoes",
    label: "Dados",
    content: (
      <>
        <h3>O que cada proteção esconde de quem está perto</h3>
        <FactTable rows={WHAT_EACH_HIDES} />
        <h3>Em empresas</h3>
        <p>
          Cada pessoa entra com a própria credencial, e não com uma senha comum. O aparelho também confere o certificado da rede,
          o que barra a gêmea.
        </p>
        <h3>Para aprofundar</h3>
        <ul>
          <li>Kurose e Ross, 6ª ed.: seções 8.6, o SSL, e 8.8, a proteção do Wi-Fi</li>
          <li>Forouzan, 4ª ed.: seção 30.3, com a troca de Diffie-Hellman, e 32.2</li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc7664">RFC 7664</a>, a troca em que o SAE se baseia
          </li>
          <li>
            <a href="https://www.rfc-editor.org/rfc/rfc8110">RFC 8110</a>, a OWE. A introdução explica o perigo da senha na
            parede do café
          </li>
        </ul>
      </>
    ),
  },
]
