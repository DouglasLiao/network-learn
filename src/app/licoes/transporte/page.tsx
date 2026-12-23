import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import TransportLab from "@/components/transport/TransportLab";
import { LESSONS } from "@/content/lessons";

import { TRANSPORT_TABS } from "./content";

export const metadata: Metadata = {
  title: "Transporte: simulador de TCP | Redes Interativas",
  description: "Perca segmentos, derrube a rede e veja como o TCP ajusta a janela de envio.",
};

const index = LESSONS.findIndex(({ id }) => id === "transporte");
const { id, name, color, explore } = LESSONS[index];

export default function TransportPage() {
  return (
    <main className="flex min-h-svh flex-col lg:h-svh">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pt-3">
        <Link href={`/#${id}`} className="button">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Jornada
        </Link>
        <h1 className="flex items-center gap-3 font-display text-3xl font-bold">
          <span className="flex size-9 items-center justify-center border-2 border-current text-xl" style={{ color }}>
            {index + 1}
          </span>
          {name}
        </h1>
        <p className="text-ink-soft max-lg:hidden">Perca segmentos e veja o TCP reagir.</p>
      </header>
      <TransportLab missions={explore?.missions ?? []} tabs={TRANSPORT_TABS} />
    </main>
  );
}
