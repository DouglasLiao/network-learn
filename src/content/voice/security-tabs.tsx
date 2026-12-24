import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import type { Tab } from "@/components/lesson/Tabs"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"

export async function voiceSecurityTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("voice-security.tabs")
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
          <ul>
            <li>{t.rich("resumo.item1", TAGS)}</li>
            <li>{t.rich("resumo.item2", TAGS)}</li>
            <li>{t.rich("resumo.item3", TAGS)}</li>
          </ul>
          <h3>{t("resumo.title3")}</h3>
          <p>{t.rich("resumo.text3", TAGS)}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t("resumo.text4")}</p>
        </>
      ),
    },
    {
      id: "protocolo",
      label: t("protocolo.label"),
      content: (
        <>
          <h3>{t("protocolo.title1")}</h3>
          <FactTable rows={t.raw("facts.natKinds")} />
          <p>{t("protocolo.text1")}</p>
          <h3>{t("protocolo.title2")}</h3>
          <FactTable rows={t.raw("facts.pathTools")} />
          <h3>{t("protocolo.title3")}</h3>
          <FactTable rows={t.raw("facts.srtpView")} />
          <h3>{t("protocolo.title4")}</h3>
          <p>{t.rich("protocolo.text2", TAGS)}</p>
          <h3>{t("protocolo.title5")}</h3>
          <p>{t("protocolo.text3")}</p>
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
          <CodeBlock {...examples.stun} />
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <h3>{t("especificacoes.title1")}</h3>
          <FactTable rows={t.raw("facts.securityNumbers")} />
          <h3>{t("especificacoes.title2")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>
              {t.rich("especificacoes.item3", {
                link: withLink("https://www.rfc-editor.org/rfc/rfc3711").link,
                link2: withLink("https://www.rfc-editor.org/rfc/rfc5764").link,
              })}
            </li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc4787"))}</li>
            <li>{t.rich("especificacoes.item5", withLink("https://www.rfc-editor.org/rfc/rfc6562"))}</li>
            <li>
              {t.rich("especificacoes.item6", {
                link: withLink("https://www.rfc-editor.org/rfc/rfc8489").link,
                link2: withLink("https://www.rfc-editor.org/rfc/rfc8656").link,
                link3: withLink("https://www.rfc-editor.org/rfc/rfc8445").link,
              })}
            </li>
          </ul>
        </>
      ),
    },
  ]
}
