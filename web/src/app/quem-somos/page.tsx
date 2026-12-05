import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Quem Somos",
  description:
    "Conheça o portal Sobre o Povo: jornalismo regional independente dedicado a informar Cuiabá, Rondonópolis e todo o estado de Mato Grosso.",
  alternates: {
    canonical: "/quem-somos",
  },
};

export default function QuemSomosPage() {
  return (
    <article className="institutional-page">
      <nav className="breadcrumbs-nav" aria-label="Breadcrumb" style={{ marginTop: 0 }}>
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>Quem Somos</span>
      </nav>

      <h1>Quem Somos</h1>

      <p>
        O <strong>Sobre o Povo</strong> é um portal de notícias independente
        focado na cobertura jornalística de <strong>Mato Grosso</strong> e dos
        principais acontecimentos nacionais que impactam o dia a dia da
        população.
      </p>

      <p>
        Nossa missão editorial é levar informação ágil, clara, verificada e
        acessível para os moradores da Baixada Cuiabana (Cuiabá e Várzea
        Grande), Rondonópolis, Sinop, Sorriso e todos os municípios do interior
        mato-grossense, valorizando a perspectiva do cidadão.
      </p>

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
          <strong>Economia:</strong> Agronegócio, comércio, indústria, finanças
          e indicadores econômicos da região.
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
        Nossas reportagens são apuradas e redigidas com foco na fidelidade aos
        fatos e respeito às fontes oficiais — como órgãos públicos, prefeituras,
        secretarias estaduais, forças de segurança e instituições de pesquisa.
        Sempre que necessário, eventuais correções ou atualizações são
        realizadas com transparência para nossos leitores.
      </p>

      <p>
        Para sugestões de pauta, correções ou parcerias comerciais, acesse nossa
        página de <Link href="/fale-conosco" style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}>Fale Conosco</Link>.
      </p>
    </article>
  );
}
