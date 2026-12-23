import type { Metadata } from "next";
import Link from "next/link";
import {
  CHIEF_EDITOR,
  EDITORIAL_EMAIL,
  HEADQUARTERS_LABEL,
} from "@/lib/authors";
import { COMMERCIAL_WHATSAPP_URL } from "@/lib/categories";

export const metadata: Metadata = {
  title: "Política Editorial e de Correções",
  description:
    "Princípios jornalísticos, checagem de fatos, transparência no uso de tecnologia e protocolo de correções do portal Sobre o Povo.",
  alternates: {
    canonical: "/politica-editorial",
  },
};

export default function PoliticaEditorialPage() {
  return (
    <article className="institutional-page">
      <nav
        className="breadcrumbs-nav"
        aria-label="Breadcrumb"
        style={{ marginTop: 0 }}
      >
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>Política Editorial</span>
      </nav>

      <h1>Política Editorial e de Correções</h1>

      <p>
        O portal <strong>Sobre o Povo</strong>, sediado em{" "}
        <strong>{HEADQUARTERS_LABEL}</strong> e sob direção editorial de{" "}
        <Link
          href={`/autor/${CHIEF_EDITOR.slug}`}
          style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
        >
          {CHIEF_EDITOR.name}
        </Link>
        , adota critérios claros de apuração, independência e transparência para
        servir os leitores de Mato Grosso e do Brasil com informação útil e
        confiável.
      </p>

      <h2>1. Apuração e Fontes Oficiais</h2>
      <p>
        Nossa cobertura prioriza informações de interesse público provenientes
        de fontes primárias e institucionais — incluindo prefeituras, câmaras
        municipais, Governo do Estado de Mato Grosso, Assembleia Legislativa
        (ALMT), Polícia Militar, Polícia Civil, Politec, Ministério Público,
        Poder Judiciário e órgãos federais.
      </p>
      <p>
        Todas as matérias exibem a ficha técnica com a indicação dos órgãos e
        fontes consultados, diferenciando claramente reportagens informativas de
        artigos publicados na editoria <strong>Opinião</strong>.
      </p>

      <h2>2. Uso Responsável de Tecnologia e Supervisão Humana</h2>
      <p>
        Utilizamos recursos modernos de monitoramento de fontes públicas e
        automação editorial para agilizar a organização e a síntese de pautas
        regionais. Todo o fluxo editorial, categorização, curadoria de manchetes
        e revisão de integridade das publicações segue as diretrizes e a
        supervisão do editor-chefe responsável pelo portal.
      </p>

      <h2>3. Separação entre Jornalismo e Publicidade</h2>
      <p>
        O conteúdo noticioso do Sobre o Povo é independente da área comercial.
        Anúncios diretos, espaços programáticos (como Google AdSense) e
        eventuais conteúdos patrocinados (publieditoriais) são visualmente
        separados das notícias e não interferem na cobertura factual dos fatos.
      </p>

      <h2 id="correcoes">4. Política de Correções e Atualizações</h2>
      <p>
        A precisão é prioridade no nosso trabalho. Quando uma informação
        precisa ser corrigida, complementada ou atualizada após novos
        desdobramentos oficiais:
      </p>
      <ul>
        <li>
          Corrigimos o texto o mais rápido possível após a confirmação factual.
        </li>
        <li>
          Em casos de retificação relevante (como nomes, números, datas ou
          esclarecimentos oficiais de envolvidos), registramos a atualização de
          forma clara na matéria.
        </li>
        <li>
          Garantimos espaço para manifestação e direito de resposta às partes
          citadas em reportagens.
        </li>
      </ul>

      <p>
        Para reportar qualquer erro ou enviar esclarecimentos oficiais, entre em
        contato diretamente com a redação pelo e-mail{" "}
        <a
          href={`mailto:${EDITORIAL_EMAIL}?subject=Corre%C3%A7%C3%A3o%20Editorial%20-%20Sobre%20o%20Povo`}
          style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
        >
          {EDITORIAL_EMAIL}
        </a>{" "}
        ou pelo{" "}
        <a
          href={COMMERCIAL_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
        >
          WhatsApp (65) 99304-4444
        </a>
        .
      </p>
    </article>
  );
}
