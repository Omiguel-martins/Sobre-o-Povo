import type { Metadata } from "next";
import Link from "next/link";
import {
  CHIEF_EDITOR,
  EDITORIAL_EMAIL,
  HEADQUARTERS_LABEL,
  OFFICIAL_INSTAGRAM_HANDLE,
  OFFICIAL_INSTAGRAM_URL,
} from "@/lib/authors";
import { COMMERCIAL_WHATSAPP_URL } from "@/lib/categories";

export const metadata: Metadata = {
  title: "Fale Conosco e Anuncie",
  description:
    "Entre em contato com a redação, envie sugestões de pauta ou fale com o comercial do portal Sobre o Povo em Rondonópolis e Mato Grosso.",
  alternates: {
    canonical: "/fale-conosco",
  },
};

export default function FaleConoscoPage() {
  return (
    <article className="institutional-page">
      <nav
        className="breadcrumbs-nav"
        aria-label="Breadcrumb"
        style={{ marginTop: 0 }}
      >
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>Fale Conosco</span>
      </nav>

      <h1>Fale Conosco</h1>

      <p>
        Quer enviar uma sugestão de pauta da sua cidade, encaminhar um release
        oficial, solicitar uma correção editorial ou anunciar a sua marca no
        portal <strong>Sobre o Povo</strong>? Nossa equipe atende diretamente
        pelos canais oficiais abaixo.
      </p>

      <h2>Canais Oficiais da Redação</h2>
      <div className="expediente-box">
        <ul>
          <li>
            <strong>E-mail Editorial e Comercial:</strong>{" "}
            <a
              href={`mailto:${EDITORIAL_EMAIL}`}
              style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
            >
              {EDITORIAL_EMAIL}
            </a>
          </li>
          <li>
            <strong>WhatsApp Direto:</strong>{" "}
            <a
              href={COMMERCIAL_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
            >
              (65) 99304-4444
            </a>
          </li>
          <li>
            <strong>Instagram Oficial:</strong>{" "}
            <a
              href={OFFICIAL_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
            >
              {OFFICIAL_INSTAGRAM_HANDLE}
            </a>
          </li>
          <li>
            <strong>Sede Editorial:</strong> {HEADQUARTERS_LABEL}
          </li>
          <li>
            <strong>Responsável Editorial:</strong>{" "}
            <Link
              href={`/autor/${CHIEF_EDITOR.slug}`}
              style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
            >
              {CHIEF_EDITOR.name} ({CHIEF_EDITOR.role})
            </Link>
          </li>
        </ul>
      </div>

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

      <h2>Solicitações de Correção ou Direito de Resposta</h2>
      <p>
        Se você identificou qualquer imprecisão factual em uma reportagem, envie
        o link da matéria e os documentos ou esclarecimentos para{" "}
        <a
          href={`mailto:${EDITORIAL_EMAIL}?subject=Solicita%C3%A7%C3%A3o%20de%20Corre%C3%A7%C3%A3o%20-%20Sobre%20o%20Povo`}
          style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
        >
          {EDITORIAL_EMAIL}
        </a>
        . Veja detalhes do nosso compromisso em{" "}
        <Link
          href="/politica-editorial#correcoes"
          style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
        >
          Política Editorial e de Correções
        </Link>
        .
      </p>

      <h2>Publicidade e Mídia no Portal</h2>
      <p>
        Oferecemos formatos de alta visibilidade em desktop e dispositivos
        móveis (Mega Banner Topo, Full Banner Intermediário, Banner Lateral
        Quadrado, Arranha-céu e Sticky Banner Mobile), além de publieditoriais
        devidamente identificados para empresas e instituições de Mato Grosso.
      </p>
    </article>
  );
}
