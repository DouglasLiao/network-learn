import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function identityTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("email-identity.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t.rich("resumo.text1", TAGS)}</p>
          <h3>{t("resumo.title1")}</h3>
          <p>{t.rich("resumo.text2", TAGS)}</p>
          <h3>{t("resumo.title2")}</h3>
          <ul>
            <li>{t.rich("resumo.item1", TAGS)}</li>
            <li>{t.rich("resumo.item2", TAGS)}</li>
            <li>{t.rich("resumo.item3", TAGS)}</li>
          </ul>
          <h3>{t("resumo.title3")}</h3>
          <p>{t.rich("resumo.text3", TAGS)}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t.rich("resumo.text4", TAGS)}</p>
        </>
      ),
    },
    {
      id: "protocolo",
      label: t("protocolo.label"),
      content: (
        <>
          <h3>{t("protocolo.title1")}</h3>
          <FactTable rows={t.raw("facts.proofs")} />
          <h3>{t("protocolo.title2")}</h3>
          <FactTable rows={t.raw("facts.identityRecords")} />
          <p>{t.rich("protocolo.text1", TAGS)}</p>
          <h3>{t("protocolo.title3")}</h3>
          <FactTable rows={t.raw("facts.whatBreaks")} />
          <h3>{t("protocolo.title4")}</h3>
          <FactTable rows={t.raw("facts.dmarcPolicies")} />
          <p>{t.rich("protocolo.text2", TAGS)}</p>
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
          <CodeBlock {...examples.check} />
          <h3>{t("exemplo.title2")}</h3>
          <p>{t.rich("exemplo.text2", TAGS)}</p>
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <h3>{t("especificacoes.title1")}</h3>
          <p>{t("especificacoes.text1")}</p>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc7208"))}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc6376"))}</li>
            <li>{t.rich("especificacoes.item5", withLink("https://www.rfc-editor.org/rfc/rfc9989"))}</li>
          </ul>
          <h3>{t("especificacoes.title2")}</h3>
          <p>{t("especificacoes.text2")}</p>
        </>
      ),
    },
  ]
}
