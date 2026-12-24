import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function talkTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("voice-talk.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t("resumo.text1")}</p>
          <h3>{t("resumo.title1")}</h3>
          <p>{t.rich("resumo.text2", TAGS)}</p>
          <h3>{t("resumo.title2")}</h3>
          <p>{t("resumo.text3")}</p>
          <h3>{t("resumo.title3")}</h3>
          <p>{t("resumo.text4")}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t("resumo.text5")}</p>
          <h3>{t("resumo.title5")}</h3>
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
          <pre tabIndex={0}>
            <code>
              {["d = (1 − u) × d + u × (r − t)", "v = (1 − u) × v + u × |r − t − d|"].join("\n")}
            </code>
          </pre>
          <h3>{t("protocolo.title2")}</h3>
          <pre tabIndex={0}>
            <code>{t("protocolo.formula")}</code>
          </pre>
          <FactTable rows={t.raw("facts.playoutTerms")} />
          <p>{t("protocolo.text1")}</p>
          <h3>{t("protocolo.title3")}</h3>
          <p>{t("protocolo.text2")}</p>
          <h3>{t("protocolo.title4")}</h3>
          <FactTable rows={t.raw("facts.hidingWays")} />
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
          <CodeBlock {...examples.wait} />
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <h3>{t("especificacoes.title1")}</h3>
          <FactTable rows={t.raw("facts.playoutNumbers")} />
          <h3>{t("especificacoes.title2")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc3550"))}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc3551"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
