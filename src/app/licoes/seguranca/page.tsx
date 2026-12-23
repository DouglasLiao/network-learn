import type { Metadata } from "next";

import LessonPage from "@/components/lesson/LessonPage";
import SecurityLab from "@/components/security/SecurityLab";

import { SECURITY_TABS } from "./content";

export const metadata: Metadata = {
  title: "Segurança: simulador de firewall e HTTPS | Redes Interativas",
  description: "Monte as regras de um firewall e compare o que um espião lê com e sem criptografia.",
};

export default function SecurityPage() {
  return (
    <LessonPage id="seguranca" tagline="Monte as regras e barre só o que deve ser barrado.">
      {(missions) => <SecurityLab missions={missions} tabs={SECURITY_TABS} />}
    </LessonPage>
  );
}
