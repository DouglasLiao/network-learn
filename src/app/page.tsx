import ScrollScene from "@/components/scene/ScrollScene";

const SECTIONS = [
  {
    tag: "Camada de Aplicação",
    title: "O host gera os dados",
    body:
      "Seu navegador monta uma requisição HTTP. Este é o ponto de partida do pacote — ainda sem nenhum cabeçalho de rede.",
  },
  {
    tag: "Camada de Enlace",
    title: "O switch encaminha o quadro",
    body:
      "O quadro Ethernet carrega o pacote até o próximo salto, usando endereços MAC dentro da rede local.",
  },
  {
    tag: "Camada de Aplicação (destino)",
    title: "O servidor responde",
    body:
      "Do outro lado, o servidor recebe, processa e devolve a resposta — fechando o ciclo de uma requisição.",
  },
];

export default function Home() {
  return (
    <>
      <ScrollScene />

      <main id="scroll-content" className="relative z-10">
        {SECTIONS.map((section, i) => (
          <section
            key={section.tag}
            className="flex min-h-screen items-center justify-start px-10 md:px-24"
          >
            <div className="max-w-md rounded-2xl border border-white/10 bg-slate-950/60 p-8 backdrop-blur-md">
              <p className="mb-2 text-sm font-medium uppercase tracking-wide text-sky-400">
                {section.tag}
              </p>
              <h2 className="mb-4 text-3xl font-semibold text-white">
                {section.title}
              </h2>
              <p className="text-slate-300">{section.body}</p>
              <p className="mt-6 text-xs text-slate-500">
                Seção {i + 1} de {SECTIONS.length} — role para continuar
              </p>
            </div>
          </section>
        ))}
      </main>
    </>
  );
}
