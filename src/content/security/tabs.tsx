import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function securityTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("security.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t.rich("resumo.text1", TAGS)}</p>
          <h3>{t("resumo.title1")}</h3>
          <ul>
            <li>{t("resumo.item1")}</li>
            <li>{t("resumo.item2")}</li>
            <li>{t("resumo.item3")}</li>
          </ul>
          <h3>{t("resumo.title2")}</h3>
          <p>{t("resumo.text2")}</p>
          <h3>{t("resumo.title3")}</h3>
          <ul>
            <li>{t.rich("resumo.item4", TAGS)}</li>
            <li>{t.rich("resumo.item5", TAGS)}</li>
          </ul>
          <h3>{t("resumo.title4")}</h3>
          <p>{t.rich("resumo.text3", TAGS)}</p>
          <h3>{t("resumo.title5")}</h3>
          <ul>
            <li>{t.rich("resumo.item6", TAGS)}</li>
            <li>{t.rich("resumo.item7", TAGS)}</li>
            <li>{t.rich("resumo.item8", TAGS)}</li>
          </ul>
          <p>{t("resumo.text4")}</p>
          <h3>{t("resumo.title6")}</h3>
          <p>{t("resumo.text5")}</p>
          <p>{t("resumo.text6")}</p>
        </>
      ),
    },
    {
      id: "protocolo",
      label: t("protocolo.label"),
      content: (
        <>
          <h3>{t("protocolo.title1")}</h3>
          <p>{t("protocolo.text1")}</p>
          <FactTable rows={t.raw("facts.keyChoices")} />
          <h3>{t("protocolo.title2")}</h3>
          <ol>
            <li>{t("protocolo.item1")}</li>
            <li>{t("protocolo.item2")}</li>
            <li>{t.rich("protocolo.item3", TAGS)}</li>
            <li>{t.rich("protocolo.item4", TAGS)}</li>
          </ol>
          <h3>{t("protocolo.title3")}</h3>
          <p>{t("protocolo.text2")}</p>
          <p>{t("protocolo.text3")}</p>
          <h3>{t("protocolo.title4")}</h3>
          <ol>
            <li>{t("protocolo.item5")}</li>
            <li>{t("protocolo.item6")}</li>
            <li>{t("protocolo.item7")}</li>
            <li>{t("protocolo.item8")}</li>
            <li>{t("protocolo.item9")}</li>
          </ol>
          <p>{t("protocolo.text4")}</p>
          <h3>{t("protocolo.title5")}</h3>
          <FactTable rows={t.raw("facts.firewallKinds")} />
        </>
      ),
    },
    {
      id: "exemplo",
      label: t("exemplo.label"),
      content: (
        <>
          <h3>{t("exemplo.title1")}</h3>
          <p>{t("exemplo.text1")}</p>
          <CodeBlock {...examples.caesar} />
          <p>{t("exemplo.text2")}</p>
          <h3>{t("exemplo.title2")}</h3>
          <CodeBlock {...examples.rsa} />
          <h3>{t("exemplo.title3")}</h3>
          <p>{t("exemplo.text3")}</p>
          <CodeBlock {...examples.tls} />
          <p>{t("exemplo.text4")}</p>
          <h3>{t("exemplo.title4")}</h3>
          <p>{t("exemplo.text5")}</p>
          <CodeBlock {...examples.rules} />
          <p>{t("exemplo.text6")}</p>
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <FactTable rows={t.raw("facts.specs")} />
          <h3>{t("especificacoes.title1")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc9846"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
