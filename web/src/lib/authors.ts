import { SITE_URL, slugifyText } from "./categories";

export const EDITORIAL_EMAIL = "linknews.mt@gmail.com";
export const HEADQUARTERS_CITY = "Rondonópolis";
export const HEADQUARTERS_STATE = "MT";
export const HEADQUARTERS_LABEL = `${HEADQUARTERS_CITY} - ${HEADQUARTERS_STATE}`;
export const OFFICIAL_INSTAGRAM_URL = "https://www.instagram.com/sobreopovobr";
export const OFFICIAL_INSTAGRAM_HANDLE = "@sobreopovobr";

export interface AuthorProfile {
  slug: string;
  name: string;
  role: string;
  location: string;
  initials: string;
  bio: string;
  credentials: string;
  email: string;
  instagramUrl?: string;
  instagramHandle?: string;
  sameAs: string[];
  knowsAbout: string[];
  isChiefEditor?: boolean;
}

export const AUTHORS: AuthorProfile[] = [
  {
    slug: "miguel-martins",
    name: "Miguel Martins",
    role: "Editor-chefe e Cofundador",
    location: "Rondonópolis - MT",
    initials: "MM",
    bio: "Cofundador do portal Sobre o Povo e editor/redator-chefe do portal. Especialista em marketing e Inteligência Artificial, certificado pelo O Novo Mercado, com atuação editorial focada em Rondonópolis e na cobertura jornalística de Mato Grosso.",
    credentials: "Especialista em Marketing e I.A. — Certificado pelo O Novo Mercado",
    email: EDITORIAL_EMAIL,
    instagramUrl: "https://www.instagram.com/omiguel.martins",
    instagramHandle: "@omiguel.martins",
    sameAs: ["https://www.instagram.com/omiguel.martins"],
    knowsAbout: [
      "Jornalismo Regional de Mato Grosso",
      "Rondonópolis",
      "Cidades e Cotidiano de MT",
      "Política e Economia Regional",
      "Marketing Digital",
      "Inteligência Artificial",
    ],
    isChiefEditor: true,
  },
];

export const CHIEF_EDITOR: AuthorProfile = AUTHORS[0];

const GENERIC_NEWSROOM_NAMES = new Set([
  "",
  "redacao",
  "redacao sobre o povo",
  "redacao mt",
  "sobre o povo",
  "equipe",
  "equipe sobre o povo",
]);

function normalizeName(value: string): string {
  return slugifyText(value).replace(/-/g, " ").trim();
}

export function getAuthorBySlug(slug: string): AuthorProfile | undefined {
  const clean = slugifyText(decodeURIComponent(slug || ""));
  return AUTHORS.find((a) => a.slug === clean);
}

export function getAuthorByName(name?: string | null): AuthorProfile | undefined {
  if (!name) return undefined;
  const normalized = normalizeName(name);
  return AUTHORS.find(
    (a) =>
      normalizeName(a.name) === normalized ||
      a.slug === slugifyText(name)
  );
}

export interface ResolvedAuthor {
  isPerson: boolean;
  displayName: string;
  href: string;
  absoluteUrl: string;
  profile: AuthorProfile | null;
}

export function resolveAuthor(authorName?: string | null): ResolvedAuthor {
  const raw = (authorName || "").trim();
  const matchedProfile = getAuthorByName(raw);

  if (matchedProfile) {
    return {
      isPerson: true,
      displayName: matchedProfile.name,
      href: `/autor/${matchedProfile.slug}`,
      absoluteUrl: `${SITE_URL}/autor/${matchedProfile.slug}`,
      profile: matchedProfile,
    };
  }

  const normalized = normalizeName(raw);
  if (GENERIC_NEWSROOM_NAMES.has(normalized)) {
    return {
      isPerson: false,
      displayName: "Redação Sobre o Povo",
      href: "/quem-somos",
      absoluteUrl: `${SITE_URL}/quem-somos`,
      profile: null,
    };
  }

  return {
    isPerson: true,
    displayName: raw,
    href: "/quem-somos",
    absoluteUrl: `${SITE_URL}/quem-somos`,
    profile: null,
  };
}

export function buildPersonJsonLd(profile: AuthorProfile) {
  return {
    "@type": "Person",
    "@id": `${SITE_URL}/autor/${profile.slug}#person`,
    name: profile.name,
    jobTitle: profile.role,
    description: profile.bio,
    url: `${SITE_URL}/autor/${profile.slug}`,
    sameAs: profile.sameAs,
    knowsAbout: profile.knowsAbout,
    worksFor: {
      "@id": `${SITE_URL}/#organization`,
    },
    homeLocation: {
      "@type": "Place",
      name: `${HEADQUARTERS_CITY}, ${HEADQUARTERS_STATE}, Brasil`,
    },
  };
}

export function buildArticleAuthorJsonLd(authorName?: string | null) {
  const resolved = resolveAuthor(authorName);

  if (resolved.isPerson && resolved.profile) {
    return buildPersonJsonLd(resolved.profile);
  }

  if (!resolved.isPerson) {
    return {
      "@type": "NewsMediaOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: resolved.displayName,
      url: resolved.absoluteUrl,
    };
  }

  return {
    "@type": "Person",
    name: resolved.displayName,
    url: resolved.absoluteUrl,
    worksFor: {
      "@id": `${SITE_URL}/#organization`,
    },
  };
}
