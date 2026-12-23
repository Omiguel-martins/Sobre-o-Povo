export interface CategoryInfo {
  slug: string;
  name: string;
  color: string;
  description: string;
}

export const CATEGORIES: CategoryInfo[] = [
  {
    slug: "brasil",
    name: "Brasil",
    color: "var(--color-category-green)",
    description:
      "Acompanhe as principais notícias do Brasil, decisões nacionais, economia, esportes e acontecimentos de impacto para os mato-grossenses.",
  },
  {
    slug: "politica",
    name: "Política",
    color: "var(--color-category-green)",
    description:
      "Cobertura política de Mato Grosso e Brasília: Assembleia Legislativa, Governo do Estado, prefeituras, eleições e bastidores do poder.",
  },
  {
    slug: "cidades",
    name: "Cidades",
    color: "hsl(5, 75%, 52%)",
    description:
      "Últimas notícias de Cuiabá, Várzea Grande, Rondonópolis, Sinop, Sorriso e municípios de Mato Grosso: trânsito, segurança, serviços e cotidiano.",
  },
  {
    slug: "economia",
    name: "Economia",
    color: "var(--color-category-blue)",
    description:
      "Notícias de economia, agronegócio em Mato Grosso, comércio local, mercado de trabalho, finanças pessoais e indicadores econômicos.",
  },
  {
    slug: "cultura",
    name: "Cultura",
    color: "hsl(283, 39%, 53%)",
    description:
      "Agenda cultural, eventos regionais, gastronomia cuiabana, música, cinema, arte e tradições de Mato Grosso e do Brasil.",
  },
  {
    slug: "celebridades",
    name: "Celebridades",
    color: "hsl(330, 70%, 50%)",
    description:
      "Tudo sobre famosos, entretenimento, televisão, música, bastidores das celebridades e assuntos em alta nas redes sociais.",
  },
  {
    slug: "opiniao",
    name: "Opinião",
    color: "var(--color-accent-orange)",
    description:
      "Artigos de opinião, análises, colunas e editoriais sobre os temas que movimentam Mato Grosso e o Brasil.",
  },
];

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  const clean = decodeURIComponent(slug).toLowerCase().trim();
  const found = CATEGORIES.find((c) => c.slug === clean);
  if (found) return found;
  // Suporte também caso receba nome com acento (ex: "política" -> "politica")
  const normalized = slugifyText(clean);
  return CATEGORIES.find((c) => c.slug === normalized);
}

export function getCategorySlugByName(name: string): string {
  const clean = (name || "").toLowerCase().trim();
  const found = CATEGORIES.find(
    (c) => c.name.toLowerCase() === clean || c.slug === slugifyText(clean)
  );
  return found ? found.slug : "brasil";
}

export function getCategoryColor(categoryName: string): string {
  const normalized = (categoryName || "").toLowerCase().trim();
  switch (normalized) {
    case "economia":
      return "var(--color-category-blue)";
    case "brasil & política":
    case "política":
    case "politica":
    case "brasil":
      return "var(--color-category-green)";
    case "cidades":
      return "hsl(5, 75%, 52%)";
    case "celebridades":
      return "hsl(330, 70%, 50%)";
    case "opinião":
    case "opiniao":
      return "var(--color-accent-orange)";
    case "cultura":
      return "hsl(283, 39%, 53%)";
    default:
      return "var(--color-text-light)";
  }
}

export function slugifyText(text: string): string {
  const map: Record<string, string> = {
    á: "a", à: "a", â: "a", ä: "a", ã: "a", å: "a",
    é: "e", è: "e", ê: "e", ë: "e",
    í: "i", ì: "i", î: "i", ï: "i",
    ó: "o", ò: "o", ô: "o", ö: "o", õ: "o",
    ú: "u", ù: "u", û: "u", ü: "u",
    ç: "c", ñ: "n",
  };
  let processed = (text || "").toLowerCase();
  for (const char in map) {
    processed = processed.replace(new RegExp(char, "g"), map[char]);
  }
  processed = processed.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return processed || "noticia";
}

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://www.sobreopovo.com.br";

export const DEFAULT_LOGO_PATH = "/assets/logosemfundo.png";
export const DEFAULT_ABSOLUTE_LOGO = `${SITE_URL}${DEFAULT_LOGO_PATH}`;
export const COMMERCIAL_WHATSAPP_NUMBER = "5565993044444";
export const COMMERCIAL_WHATSAPP_URL = `https://wa.me/${COMMERCIAL_WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Olá! Gostaria de saber mais sobre os espaços publicitários do portal Sobre o Povo."
)}`;

export function hasRealNewsImage(imgUrl?: string | null): boolean {
  if (!imgUrl || typeof imgUrl !== "string") return false;
  const clean = imgUrl.trim();
  if (
    clean === "" ||
    clean.toLowerCase() === "null" ||
    clean.toLowerCase() === "undefined" ||
    clean.toLowerCase() === "none"
  ) {
    return false;
  }
  return !clean.includes("logosemfundo.png");
}

export function canOptimizeImage(src: string): boolean {
  if (!src) return false;
  if (src.startsWith("/")) return true;
  try {
    const { protocol, hostname } = new URL(src);
    if (protocol !== "https:") return false;
    return (
      hostname.endsWith(".supabase.co") ||
      hostname === "sobreopovo.com.br" ||
      hostname === "www.sobreopovo.com.br" ||
      hostname === "images.unsplash.com"
    );
  } catch {
    return false;
  }
}

export function getValidNewsImage(imgUrl?: string | null): string {
  if (!imgUrl || typeof imgUrl !== "string") return DEFAULT_LOGO_PATH;
  const clean = imgUrl.trim();
  if (
    clean === "" ||
    clean.toLowerCase() === "null" ||
    clean.toLowerCase() === "undefined" ||
    clean.toLowerCase() === "none"
  ) {
    return DEFAULT_LOGO_PATH;
  }
  return clean;
}

export function getAbsoluteImageUrl(imgUrl?: string | null): string {
  const valid = getValidNewsImage(imgUrl);
  if (valid.startsWith("http://") || valid.startsWith("https://")) {
    return valid;
  }
  return `${SITE_URL}${valid.startsWith("/") ? "" : "/"}${valid}`;
}

export function formatFriendlyDate(dateInput: string | Date): string {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);

  if (diffMinutes >= 0 && diffMinutes < 1) {
    return "Agora mesmo";
  }
  if (diffMinutes >= 1 && diffMinutes < 60) {
    return `Há ${diffMinutes} ${diffMinutes === 1 ? "minuto" : "minutos"}`;
  }
  if (diffHours >= 1 && diffHours < 24) {
    return `Há ${diffHours} ${diffHours === 1 ? "hora" : "horas"}`;
  }

  const formattedDate = date.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Cuiaba",
  });
  const formattedTime = date.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Cuiaba",
  });

  return `${formattedDate} às ${formattedTime}`;
}
