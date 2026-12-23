import type { Metadata } from "next";

import LessonPage from "@/components/lesson/LessonPage";
import LinkLab from "@/components/link/LinkLab";

import { LINK_TABS } from "./content";

export const metadata: Metadata = {
  title: "Enlace: simulador de switch e CRC | Redes Interativas",
  description: "Envie quadros, veja o switch aprender endereços e troque bits para testar o CRC.",
};

export default function LinkPage() {
  return (
    <LessonPage id="enlace" tagline="Envie quadros e veja o switch aprender.">
      {(missions) => <LinkLab missions={missions} tabs={LINK_TABS} />}
    </LessonPage>
  );
}
