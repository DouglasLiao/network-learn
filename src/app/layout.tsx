import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Redes Interativas — Esqueleto",
  description: "Aprendizado de redes de computadores com animações 3D e scroll",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0b1120] font-sans">{children}</body>
    </html>
  );
}
