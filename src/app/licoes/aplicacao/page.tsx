import type { Metadata } from "next";

import ApplicationLab from "@/components/application/ApplicationLab";
import LessonPage from "@/components/lesson/LessonPage";

import { APPLICATION_TABS } from "./content";

export const metadata: Metadata = {
  title: "Aplicação: simulador de DNS e HTTP | Redes Interativas",
  description: "Abra páginas e acompanhe cada mensagem, da pergunta ao DNS até a resposta HTTP.",
};

export default function ApplicationPage() {
  return (
    <LessonPage id="aplicacao" tagline="Abra uma página e siga cada mensagem.">
      {(missions) => <ApplicationLab missions={missions} tabs={APPLICATION_TABS} />}
    </LessonPage>
  );
}
