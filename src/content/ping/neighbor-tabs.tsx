import { getLocale, getTranslations } from "next-intl/server"

import CodeBlock from "@/components/lesson/CodeBlock"
import FactTable from "@/components/lesson/FactTable"
import HeaderDiagram from "@/components/lesson/HeaderDiagram"
import type { Tab } from "@/components/lesson/Tabs"
import { headerFields } from "@/content/header-fields"
import { TAGS, withLink } from "@/content/rich"

import { EXAMPLES } from "./examples"
import { ARP_BITS } from "./facts"

export async function neighborTabs(): Promise<readonly Tab[]> {
  const t = await getTranslations("ping-neighbor.tabs")
  const examples = EXAMPLES[await getLocale()]
  return [
    {
      id: "resumo",
      label: t("resumo.label"),
      content: (
        <>
          <p>{t.rich("resumo.text1", TAGS)}</p>
          <h3>{t("resumo.title1")}</h3>
          <FactTable rows={t.raw("facts.nextHops")} />
          <p>{t("resumo.text2")}</p>
          <h3>{t("resumo.title2")}</h3>
          <p>{t("resumo.text3")}</p>
          <h3>{t("resumo.title3")}</h3>
          <p>{t("resumo.text4")}</p>
          <h3>{t("resumo.title4")}</h3>
          <p>{t("resumo.text5")}</p>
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
          <HeaderDiagram
            label={t("protocolo.name1")}
            fields={headerFields(ARP_BITS, t.raw("facts.arpMessage"))}
            initial={4}
          />
          <h3>{t("protocolo.title2")}</h3>
          <ol>
            <li>{t("protocolo.item1")}</li>
            <li>{t("protocolo.item2")}</li>
            <li>{t("protocolo.item3")}</li>
          </ol>
          <h3>{t("protocolo.title3")}</h3>
          <p>{t("protocolo.text2")}</p>
          <h3>{t("protocolo.title4")}</h3>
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
          <CodeBlock {...examples.arp} />
          <h3>{t("exemplo.title2")}</h3>
          <CodeBlock {...examples.neighbors} />
          <p>{t("exemplo.text2")}</p>
        </>
      ),
    },
    {
      id: "especificacoes",
      label: t("especificacoes.label"),
      content: (
        <>
          <FactTable rows={t.raw("facts.arpNumbers")} />
          <h3>{t("especificacoes.title1")}</h3>
          <FactTable rows={t.raw("facts.localMessages")} />
          <h3>{t("especificacoes.title2")}</h3>
          <ul>
            <li>{t("especificacoes.item1")}</li>
            <li>{t("especificacoes.item2")}</li>
            <li>{t.rich("especificacoes.item3", withLink("https://www.rfc-editor.org/rfc/rfc826"))}</li>
            <li>{t.rich("especificacoes.item4", withLink("https://www.rfc-editor.org/rfc/rfc1122"))}</li>
          </ul>
        </>
      ),
    },
  ]
}
