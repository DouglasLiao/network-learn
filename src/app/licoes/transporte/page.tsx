import type { Metadata } from "next";

import LessonPage from "@/components/lesson/LessonPage";
import TransportLab from "@/components/transport/TransportLab";

import { TRANSPORT_TABS } from "./content";

export const metadata: Metadata = {
  title: "Transporte: simulador de TCP | Redes Interativas",
  description: "Perca segmentos, derrube a rede e veja como o TCP ajusta a janela de envio.",
};

export default function TransportPage() {
  return (
    <LessonPage id="transporte" tagline="Perca segmentos e veja o TCP reagir.">
      {(missions) => <TransportLab missions={missions} tabs={TRANSPORT_TABS} />}
    </LessonPage>
  );
}
