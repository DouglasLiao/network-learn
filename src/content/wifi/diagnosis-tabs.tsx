import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function diagnosisTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("wifi-diagnosis.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t("resumo.text1")}</p>
          <h3>{t("resumo.title1")}</h3>
          <FactTable rows={t.raw("facts.diagnosisTests")} />
          <h3>{t("resumo.title2")}</h3>
          <p>{t.rich("resumo.text2", TAGS)}</p>
          <h3>{t("resumo.title3")}</h3>
          <ul>
            <li>{t("resumo.item1")}</li>
            <li>{t("resumo.item2")}</li>
            <li>{t("resumo.item3")}</li>
          </ul>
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
          <ul>
            <li>{t.rich("protocolo.item1", TAGS)}</li>
            <li>{t.rich("protocolo.item2", TAGS)}</li>
            <li>{t.rich("protocolo.item3", TAGS)}</li>
          </ul>
          <h3>{t("protocolo.title2")}</h3>
          <p>{t("protocolo.text1")}</p>
          <h3>{t("protocolo.title3")}</h3>
          <p>{t("protocolo.text2")}</p>
          <FactTable rows={t.raw("facts.portalAnswers")} />
        </>
      ),
    },
    {
      id: "exemplo",
      label: t("exemplo.label"),
      content: (
        <>
          <h3>{t("exemplo.title1")}</h3>
          <CodeBlock {...examples.commands} />
          <h3>{t("exemplo.title2")}</h3>
          <p>{t("exemplo.text1")}</p>
          <CodeBlock {...examples.probe} />
          <p>{t("exemplo.text2")}</p>
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <h3>{t("especificacoes.title1")}</h3>
          <FactTable rows={t.raw("facts.diagnosisCommands")} />
          <h3>{t("especificacoes.title2")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc3927"))}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc8952"))}</li>
            <li>{t.rich("especificacoes.item5", withLink("https://www.rfc-editor.org/rfc/rfc6585"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
