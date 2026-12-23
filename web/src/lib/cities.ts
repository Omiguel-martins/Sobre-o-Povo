import { slugifyText } from "./categories";

export interface CityHub {
  slug: string;
  name: string;
  region: string;
  description: string;
  intro: string;
  keywords: string[];
}

export const MT_CITY_HUBS: CityHub[] = [
  {
    slug: "rondonopolis",
    name: "Rondonópolis",
    region: "Região Sul de Mato Grosso",
    description:
      "Últimas notícias de Rondonópolis (MT) hoje: cotidiano, segurança pública, trânsito, prefeitura, agronegócio, economia local e serviços ao cidadão.",
    intro:
      "Acompanhe a cobertura completa de Rondonópolis, sede do portal Sobre o Povo: fatos do dia a dia, trânsito, segurança, decisões da prefeitura e economia do Sul de Mato Grosso.",
    keywords: [
      "notícias de rondonópolis",
      "rondonópolis hoje",
      "rondonópolis mt notícias",
      "últimas notícias rondonópolis",
      "polícia rondonópolis",
      "prefeitura de rondonópolis",
      "sobre o povo",
    ],
  },
  {
    slug: "cuiaba",
    name: "Cuiabá",
    region: "Baixada Cuiabana (Capital de MT)",
    description:
      "Últimas notícias de Cuiabá (MT) hoje: trânsito, segurança pública, Prefeitura de Cuiabá, Governo de Mato Grosso, ALMT, clima e serviços.",
    intro:
      "Cobertura em tempo real da capital mato-grossense: trânsito na Avenida Miguel Sutil e Fernando Corrêa, saúde, segurança, política estadual e cotidiano cuiabano.",
    keywords: [
      "notícias de cuiabá",
      "cuiabá hoje",
      "cuiabá mt notícias",
      "últimas notícias cuiabá",
      "trânsito cuiabá",
      "prefeitura de cuiabá",
      "sobre o povo",
    ],
  },
  {
    slug: "varzea-grande",
    name: "Várzea Grande",
    region: "Região Metropolitana do Vale do Rio Cuiabá",
    description:
      "Últimas notícias de Várzea Grande (MT) hoje: segurança, trânsito, abastecimento, prefeitura, aeroporto e cotidiano da cidade industrial.",
    intro:
      "Tudo o que acontece em Várzea Grande: serviços públicos, segurança, mobilidade urbana, infraestrutura e fatos que impactam a Região Metropolitana.",
    keywords: [
      "notícias de várzea grande",
      "várzea grande hoje",
      "várzea grande mt",
      "últimas notícias várzea grande",
      "prefeitura de várzea grande",
      "sobre o povo",
    ],
  },
  {
    slug: "sinop",
    name: "Sinop",
    region: "Nortão de Mato Grosso",
    description:
      "Últimas notícias de Sinop (MT) hoje: segurança pública, BR-163, agronegócio, economia, prefeitura e cotidiano do Nortão mato-grossense.",
    intro:
      "Notícias atualizadas de Sinop e da região Norte de Mato Grosso: agronegócio, rodovia BR-163, segurança pública, comércio e administração municipal.",
    keywords: [
      "notícias de sinop",
      "sinop hoje",
      "sinop mt notícias",
      "últimas notícias sinop",
      "br-163 sinop",
      "sobre o povo",
    ],
  },
  {
    slug: "sorriso",
    name: "Sorriso",
    region: "Médio-Norte de Mato Grosso",
    description:
      "Últimas notícias de Sorriso (MT) hoje: capital nacional do agronegócio, safra, BR-163, segurança pública e cotidiano municipal.",
    intro:
      "Cobertura de Sorriso, polo do agronegócio brasileiro: economia rural, infraestrutura na BR-163, segurança e serviços para a população local.",
    keywords: [
      "notícias de sorriso",
      "sorriso mt notícias",
      "sorriso hoje",
      "agronegócio sorriso",
      "sobre o povo",
    ],
  },
  {
    slug: "tangara-da-serra",
    name: "Tangará da Serra",
    region: "Região Sudoeste de Mato Grosso",
    description:
      "Últimas notícias de Tangará da Serra (MT) hoje: cotidiano, segurança, saúde, economia regional e serviços públicos do Sudoeste de MT.",
    intro:
      "Acompanhe os principais acontecimentos de Tangará da Serra e dos municípios vizinhos do Sudoeste mato-grossense.",
    keywords: [
      "notícias de tangará da serra",
      "tangará da serra hoje",
      "tangará da serra mt",
      "sobre o povo",
    ],
  },
  {
    slug: "caceres",
    name: "Cáceres",
    region: "Região Oeste / Pantanal de Mato Grosso",
    description:
      "Últimas notícias de Cáceres (MT) hoje: Pantanal, fronteira, segurança pública, turismo, prefeitura e cotidiano do Oeste de Mato Grosso.",
    intro:
      "Notícias de Cáceres e da região pantaneira: segurança de fronteira, turismo ecológico, Rio Paraguai, educação e serviços públicos.",
    keywords: [
      "notícias de cáceres",
      "cáceres mt notícias",
      "cáceres hoje",
      "pantanal mt",
      "sobre o povo",
    ],
  },
  {
    slug: "primavera-do-leste",
    name: "Primavera do Leste",
    region: "Região Sudeste de Mato Grosso",
    description:
      "Últimas notícias de Primavera do Leste (MT) hoje: economia, agronegócio, segurança pública, prefeitura e cotidiano regional.",
    intro:
      "Informação diária sobre Primavera do Leste: desenvolvimento econômico, agronegócio, segurança e serviços municipais no Sudeste de MT.",
    keywords: [
      "notícias de primavera do leste",
      "primavera do leste hoje",
      "primavera do leste mt",
      "sobre o povo",
    ],
  },
  {
    slug: "lucas-do-rio-verde",
    name: "Lucas do Rio Verde",
    region: "Médio-Norte de Mato Grosso",
    description:
      "Últimas notícias de Lucas do Rio Verde (MT) hoje: agronegócio, indústria, mercado de trabalho, segurança e cotidiano da cidade.",
    intro:
      "Acompanhe as notícias de Lucas do Rio Verde: agronegócio, agroindústria, infraestrutura urbana e fatos do Médio-Norte de Mato Grosso.",
    keywords: [
      "notícias de lucas do rio verde",
      "lucas do rio verde hoje",
      "lucas do rio verde mt",
      "sobre o povo",
    ],
  },
  {
    slug: "barra-do-garcas",
    name: "Barra do Garças",
    region: "Vale do Araguaia (Leste de Mato Grosso)",
    description:
      "Últimas notícias de Barra do Garças (MT) hoje: Vale do Araguaia, turismo, segurança pública, prefeitura e cotidiano regional.",
    intro:
      "Cobertura jornalística de Barra do Garças e do Vale do Araguaia: cotidiano, turismo, rodovias e serviços públicos no Leste de MT.",
    keywords: [
      "notícias de barra do garças",
      "barra do garças hoje",
      "barra do garças mt",
      "vale do araguaia",
      "sobre o povo",
    ],
  },
  {
    slug: "alta-floresta",
    name: "Alta Floresta",
    region: "Extremo Norte de Mato Grosso",
    description:
      "Últimas notícias de Alta Floresta (MT) hoje: cotidiano, segurança, economia, meio ambiente e serviços do Extremo Norte de Mato Grosso.",
    intro:
      "Fique por dentro das principais notícias de Alta Floresta e dos municípios do Extremo Norte mato-grossense.",
    keywords: [
      "notícias de alta floresta",
      "alta floresta hoje",
      "alta floresta mt",
      "sobre o povo",
    ],
  },
  {
    slug: "nova-mutum",
    name: "Nova Mutum",
    region: "Médio-Norte de Mato Grosso",
    description:
      "Últimas notícias de Nova Mutum (MT) hoje: agronegócio, BR-163, economia local, segurança pública e administração municipal.",
    intro:
      "Notícias atualizadas de Nova Mutum: desenvolvimento econômico, agronegócio, BR-163 e cotidiano no Médio-Norte de MT.",
    keywords: [
      "notícias de nova mutum",
      "nova mutum hoje",
      "nova mutum mt",
      "sobre o povo",
    ],
  },
];

export function getCityHubBySlug(slug: string): CityHub | undefined {
  const clean = slugifyText(decodeURIComponent(slug || ""));
  return MT_CITY_HUBS.find((c) => c.slug === clean);
}

export function getCityHubByName(name?: string | null): CityHub | undefined {
  if (!name) return undefined;
  const cleanSlug = slugifyText(name);
  return MT_CITY_HUBS.find((c) => c.slug === cleanSlug);
}
