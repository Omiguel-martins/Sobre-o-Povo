import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Saiba como o portal Sobre o Povo trata dados de navegação, cookies e privacidade em conformidade com a LGPD.",
  alternates: {
    canonical: "/politica-de-privacidade",
  },
};

export default function PoliticaDePrivacidadePage() {
  return (
    <article className="institutional-page">
      <nav className="breadcrumbs-nav" aria-label="Breadcrumb" style={{ marginTop: 0 }}>
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>Política de Privacidade</span>
      </nav>

      <h1>Política de Privacidade</h1>

      <p>
        O portal <strong>Sobre o Povo</strong> respeita a privacidade de seus
        leitores e atua em conformidade com a{" "}
        <strong>Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD)</strong>.
        Esta Política explica quais informações técnicas podem ser coletadas
        durante sua visita e como elas são utilizadas.
      </p>

      <h2>1. Coleta de Dados de Navegação e Cookies</h2>
      <p>
        A leitura das notícias do portal é aberta e não exige cadastro pessoal.
        Durante a navegação, utilizamos armazenamento local e cookies estritamente
        para:
      </p>
      <ul>
        <li>
          <strong>Preferências de leitura:</strong> Memorizar sua escolha entre
          o Modo Claro e o Modo Escuro de exibição.
        </li>
        <li>
          <strong>Métricas de audiência (Google Analytics):</strong> Coletamos
          dados estatísticos agregados e anonimizados (como páginas mais lidas,
          tipo de dispositivo, cidade aproximada e tempo de permanência) por
          meio do Google Analytics 4 (GA4), visando aprimorar nosso conteúdo e a
          velocidade do site.
        </li>
      </ul>

      <h2>2. Espaços Publicitários e Links Externos</h2>
      <p>
        O portal exibe banners publicitários de anunciantes parceiros. Ao clicar
        em um anúncio ou link externo (como sites de terceiros ou WhatsApp de
        anunciantes), você será direcionado para ambientes externos que possuem
        suas próprias políticas de privacidade, sobre as quais o Sobre o Povo
        não exerce controle.
      </p>

      <h2>3. Direitos do Titular (LGPD)</h2>
      <p>
        Você pode desativar cookies a qualquer momento nas configurações do seu
        navegador. Caso tenha dúvidas sobre privacidade ou proteção de dados,
        entre em contato conosco pela página{" "}
        <Link href="/fale-conosco" style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}>
          Fale Conosco
        </Link>
        .
      </p>
    </article>
  );
}
