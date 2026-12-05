import type { Metadata } from "next";
import Link from "next/link";
import { COMMERCIAL_WHATSAPP_URL } from "@/lib/categories";

export const metadata: Metadata = {
  title: "Fale Conosco e Anuncie",
  description:
    "Entre em contato com a redação e o departamento comercial do portal Sobre o Povo em Mato Grosso.",
  alternates: {
    canonical: "/fale-conosco",
  },
};

export default function FaleConoscoPage() {
  return (
    <article className="institutional-page">
      <nav className="breadcrumbs-nav" aria-label="Breadcrumb" style={{ marginTop: 0 }}>
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>Fale Conosco</span>
      </nav>

      <h1>Fale Conosco</h1>

      <p>
        Quer enviar uma sugestão de pauta da sua cidade, relatar um fato na sua
        região, solicitar esclarecimentos editoriais ou anunciar a sua marca no
        portal <strong>Sobre o Povo</strong>? Nossa equipe atende diretamente
        pelo nosso canal oficial no WhatsApp.
      </p>

      <h2>Atendimento Editorial e Comercial (WhatsApp)</h2>
      <p>
        Clique no botão abaixo para iniciar uma conversa direta com nossa equipe
        de atendimento e publicidade:
      </p>

      <p style={{ margin: "1.75rem 0" }}>
        <a
          href={COMMERCIAL_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-publish"
          style={{
            display: "inline-block",
            width: "auto",
            padding: "0.85rem 1.75rem",
            textDecoration: "none",
          }}
        >
          💬 Falar pelo WhatsApp: (65) 99304-4444
        </a>
      </p>

      <h2>Publicidade e Mídia no Portal</h2>
      <p>
        Oferecemos formatos de alta visibilidade em desktop e dispositivos
        móveis (Mega Banner Topo, Full Banner Intermediário, Banner Lateral
        Quadrado, Arranha-céu e Sticky Banner Mobile), além de publieditoriais
        para empresas e instituições de Mato Grosso.
      </p>
    </article>
  );
}
