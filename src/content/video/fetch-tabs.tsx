import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function fetchTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("video-fetch.tabs")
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
            <li>{t.rich("resumo.item1", TAGS)}</li>
            <li>{t.rich("resumo.item2", TAGS)}</li>
            <li>{t.rich("resumo.item3", TAGS)}</li>
          </ul>
          <h3>{t("resumo.title2")}</h3>
          <ul>
            <li>{t.rich("resumo.item4", TAGS)}</li>
            <li>{t.rich("resumo.item5", TAGS)}</li>
            <li>{t.rich("resumo.item6", TAGS)}</li>
          </ul>
          <h3>{t("resumo.title3")}</h3>
          <p>{t("resumo.text2")}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t("resumo.text3")}</p>
        </>
      ),
    },
    {
      id: "protocolo",
      label: t("protocolo.label"),
      content: (
        <>
          <h3>{t("protocolo.title1")}</h3>
          <FactTable rows={t.raw("facts.httpVersions")} />
          <h3>{t("protocolo.title2")}</h3>
          <p>{t("protocolo.text1")}</p>
          <h3>{t("protocolo.title3")}</h3>
          <FactTable rows={t.raw("facts.cdnFacts")} />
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
          <CodeBlock {...examples.connection} />
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <h3>{t("especificacoes.title1")}</h3>
          <FactTable rows={t.raw("facts.openingCosts")} />
          <h3>{t("especificacoes.title2")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc6928"))}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc9112"))}</li>
            <li>{t.rich("especificacoes.item5", withLink("https://www.rfc-editor.org/rfc/rfc9114"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
