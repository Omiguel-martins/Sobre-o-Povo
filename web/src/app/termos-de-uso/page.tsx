import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Termos de Uso",
  description:
    "Leia os Termos e Condições de Uso do portal de notícias Sobre o Povo.",
  alternates: {
    canonical: "/termos-de-uso",
  },
};

export default function TermosDeUsoPage() {
  return (
    <article className="institutional-page">
      <nav className="breadcrumbs-nav" aria-label="Breadcrumb" style={{ marginTop: 0 }}>
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>Termos de Uso</span>
      </nav>

      <h1>Termos de Uso</h1>

      <p>
        Ao acessar e ler o conteúdo do portal <strong>Sobre o Povo</strong>,
        você concorda com os termos e condições descritos abaixo.
      </p>

      <h2>1. Uso do Conteúdo Editorial</h2>
      <p>
        Os textos, títulos, compilações e elementos visuais publicados no Sobre
        o Povo destinam-se à informação pessoal e não comercial dos leitores. O
        compartilhamento de links das reportagens em redes sociais e aplicativos
        de mensagens é livre e incentivado, desde que preservados o crédito e o
        link original da matéria.
      </p>

      <h2>2. Artigos de Opinião e Publicidade</h2>
      <p>
        Textos publicados na editoria de <strong>Opinião</strong> expressam o
        ponto de vista de seus respectivos autores. Da mesma forma, ofertas,
        produtos e serviços divulgados nos espaços publicitários do portal são
        de responsabilidade exclusiva de seus respectivos anunciantes.
      </p>

      <h2>3. Atualizações destes Termos</h2>
      <p>
        O portal Sobre o Povo reserva-se o direito de atualizar estes Termos de
        Uso periodicamente para refletir melhorias técnicas, editoriais ou
        adequações legais. Para entrar em contato com nossa equipe, acesse{" "}
        <Link href="/fale-conosco" style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}>
          Fale Conosco
        </Link>
        .
      </p>
    </article>
  );
}
