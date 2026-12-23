import type { Metadata } from "next";
import Link from "next/link";
import { EDITORIAL_EMAIL, HEADQUARTERS_LABEL } from "@/lib/authors";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Saiba como o portal Sobre o Povo trata dados de navegação, cookies do Google Analytics e Google AdSense em conformidade com a LGPD.",
  alternates: {
    canonical: "/politica-de-privacidade",
  },
};

export default function PoliticaDePrivacidadePage() {
  return (
    <article className="institutional-page">
      <nav
        className="breadcrumbs-nav"
        aria-label="Breadcrumb"
        style={{ marginTop: 0 }}
      >
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>Política de Privacidade</span>
      </nav>

      <h1>Política de Privacidade</h1>

      <p>
        O portal <strong>Sobre o Povo</strong> (com sede em {HEADQUARTERS_LABEL})
        respeita a privacidade de seus leitores e atua em conformidade com a{" "}
        <strong>
          Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 — LGPD)
        </strong>
        . Esta Política explica quais informações técnicas podem ser coletadas
        durante sua visita e como cookies de medição e publicidade são
        utilizados.
      </p>

      <h2>1. Coleta de Dados de Navegação e Cookies</h2>
      <p>
        A leitura das notícias do portal é aberta e não exige cadastro pessoal.
        Durante a navegação, utilizamos armazenamento local e cookies para:
      </p>
      <ul>
        <li>
          <strong>Preferências de leitura:</strong> Memorizar sua escolha entre
          o Modo Claro e o Modo Escuro de exibição.
        </li>
        <li>
          <strong>Métricas de audiência (Google Analytics 4):</strong> Coletamos
          dados estatísticos agregados e anonimizados (como páginas mais lidas,
          tipo de dispositivo, cidade aproximada e tempo de permanência) por
          meio do Google Analytics (GA4), visando aprimorar nosso conteúdo e a
          velocidade do site.
        </li>
      </ul>

      <h2>2. Google AdSense e Cookies de Publicidade de Terceiros</h2>
      <p>
        Para manter o jornalismo regional gratuito e acessível, o{" "}
        <strong>Sobre o Povo</strong> utiliza o <strong>Google AdSense</strong>{" "}
        e redes de publicidade parceiras para exibir anúncios durante sua visita
        ao site.
      </p>
      <ul>
        <li>
          Fornecedores terceiros, incluindo o <strong>Google</strong>, utilizam
          cookies (como o cookie de publicidade do Google / DoubleClick) para
          veicular anúncios com base nas suas visitas anteriores a este portal
          ou a outros sites na internet.
        </li>
        <li>
          Com o uso de cookies de publicidade, o Google e seus parceiros podem
          veicular anúncios mais relevantes aos leitores com base na navegação
          realizada.
        </li>
        <li>
          Você pode desativar a publicidade personalizada a qualquer momento
          acessando as{" "}
          <a
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--color-accent-orange)", fontWeight: 600 }}
          >
            Configurações de Anúncios do Google
          </a>
          . Para entender em detalhes como o Google utiliza dados quando você
          acessa sites parceiros, consulte{" "}
          <a
            href="https://policies.google.com/technologies/ads"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--color-accent-orange)", fontWeight: 600 }}
          >
            Como o Google usa cookies em publicidade
          </a>
          .
        </li>
      </ul>

      <h2>3. Espaços Publicitários Diretos e Links Externos</h2>
      <p>
        O portal também exibe banners publicitários de anunciantes locais e
        links para fontes oficiais. Ao clicar em um anúncio ou link externo
        (como sites de terceiros ou WhatsApp de anunciantes), você será
        direcionado para ambientes externos que possuem suas próprias políticas
        de privacidade, sobre as quais o Sobre o Povo não exerce controle.
      </p>

      <h2>4. Direitos do Titular (LGPD) e Contato</h2>
      <p>
        Você pode gerenciar ou desativar cookies a qualquer momento nas
        configurações do seu navegador. Caso tenha dúvidas sobre privacidade,
        proteção de dados ou queira exercer direitos previstos na LGPD, entre em
        contato pelo e-mail{" "}
        <a
          href={`mailto:${EDITORIAL_EMAIL}`}
          style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
        >
          {EDITORIAL_EMAIL}
        </a>{" "}
        ou pela página{" "}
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
