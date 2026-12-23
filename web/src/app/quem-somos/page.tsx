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
  title: "Quem Somos e Expediente",
  description:
    "Conheça o portal Sobre o Povo, nosso expediente editorial em Rondonópolis - MT e a equipe responsável pela cobertura jornalística de Mato Grosso.",
  alternates: {
    canonical: "/quem-somos",
  },
};

export default function QuemSomosPage() {
  return (
    <article className="institutional-page">
      <nav
        className="breadcrumbs-nav"
        aria-label="Breadcrumb"
        style={{ marginTop: 0 }}
      >
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>Quem Somos</span>
      </nav>

      <h1>Quem Somos</h1>

      <p>
        O <strong>Sobre o Povo</strong> é um portal de notícias regional
        independente, com sede em <strong>{HEADQUARTERS_LABEL}</strong>,
        dedicado à cobertura jornalística de <strong>Mato Grosso</strong> e dos
        principais acontecimentos nacionais que impactam diretamente o cotidiano
        da população.
      </p>

      <p>
        Nossa missão editorial é levar informação ágil, clara, contextualizada e
        acessível para os leitores de Rondonópolis, Cuiabá, Várzea Grande,
        Sinop, Sorriso, Tangará da Serra, Primavera do Leste, Cáceres e todos os
        municípios mato-grossenses, sempre valorizando o ponto de vista do
        cidadão.
      </p>

      <h2>Expediente Editorial</h2>
      <div className="expediente-box">
        <ul>
          <li>
            <strong>Sede Editorial:</strong> {HEADQUARTERS_LABEL}
          </li>
          <li>
            <strong>Editor-chefe e Cofundador:</strong>{" "}
            <Link
              href={`/autor/${CHIEF_EDITOR.slug}`}
              style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
            >
              {CHIEF_EDITOR.name}
            </Link>{" "}
            — {CHIEF_EDITOR.credentials}
          </li>
          <li>
            <strong>E-mail da Redação e Contato:</strong>{" "}
            <a
              href={`mailto:${EDITORIAL_EMAIL}`}
              style={{ color: "var(--color-accent-orange)", fontWeight: 600 }}
            >
              {EDITORIAL_EMAIL}
            </a>
          </li>
          <li>
            <strong>WhatsApp (Pautas e Comercial):</strong>{" "}
            <a
              href={COMMERCIAL_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--color-accent-orange)", fontWeight: 600 }}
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
              style={{ color: "var(--color-accent-orange)", fontWeight: 600 }}
            >
              {OFFICIAL_INSTAGRAM_HANDLE}
            </a>
          </li>
        </ul>
      </div>

      <h2>Nossas Editorias</h2>
      <ul>
        <li>
          <strong>Cidades:</strong> Trânsito, segurança pública, serviços
          municipais, infraestrutura e cotidiano regional de Mato Grosso.
        </li>
        <li>
          <strong>Política:</strong> Cobertura dos poderes Executivo,
          Legislativo e Judiciário em âmbito municipal, estadual e federal.
        </li>
        <li>
          <strong>Economia:</strong> Agronegócio, comércio, indústria, concursos
          públicos, mercado de trabalho e finanças pessoais.
        </li>
        <li>
          <strong>Brasil:</strong> Fatos relevantes de repercussão nacional.
        </li>
        <li>
          <strong>Cultura, Celebridades e Opinião:</strong> Agenda artística,
          entretenimento, gastronomia regional e análises editoriais.
        </li>
      </ul>

      <h2>Compromisso Editorial e Transparência</h2>
      <p>
        Nossas reportagens são apuradas e editadas com foco na fidelidade aos
        fatos e respeito às fontes oficiais — como prefeituras, secretarias
        estaduais, órgãos do Judiciário, forças de segurança e instituições de
        pesquisa. Para conhecer nossos critérios de checagem, supervisão humana
        e protocolo de correções, consulte nossa{" "}
        <Link
          href="/politica-editorial"
          style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
        >
          Política Editorial e de Correções
        </Link>
        .
      </p>

      <p>
        Para sugestões de pauta, correções ou parcerias comerciais, acesse nossa
        página de{" "}
        <Link
          href="/fale-conosco"
          style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
        >
          Fale Conosco
        </Link>
        .
      </p>
    </article>
  );
}
