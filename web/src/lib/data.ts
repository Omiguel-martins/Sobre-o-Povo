import { getNewsStartDateIso } from "./supabase-browser";
import { analyzeArticleSeo } from "./seo-keywords";

export interface Noticia {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  author: string;
  image: string | null;
  content?: string;
  featured: boolean;
  credits?: string | null;
  date: string;
  source_url?: string | null;
  tags?: string[] | string | null;
  keywords?: string[] | string | null;
}

export interface PaginatedNoticiasResult {
  items: Noticia[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type AdSlotName =
  | "megaTopo"
  | "intermediario"
  | "quadradoLateral"
  | "arranhaceu"
  | "stickyMobile";

export interface AdItem {
  id: string;
  title: string;
  slot: AdSlotName;
  type: "image" | "video";
  url: string;
  link: string;
  active: boolean;
}

export type AdsBySlot = Record<AdSlotName, AdItem[]>;

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://wnvpkbddmhnznybvmqam.supabase.co";

const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndudnBrYmRkbWhuem55YnZtcWFtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzMjEzODgsImV4cCI6MjA5Nzg5NzM4OH0.q1OllfKvmIhjoCNTCGPKQB_5opZIVgJc0L5_8BZj7Ew";

const LIST_COLUMNS =
  "id,slug,title,summary,category,date,author,image,featured,credits";

async function supabaseFetch<T>(
  restPathWithQuery: string,
  revalidateSeconds = 60
): Promise<T | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${restPathWithQuery}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      signal: AbortSignal.timeout(3500),
      next: { revalidate: revalidateSeconds },
    });

    if (!res.ok) {
      return null;
    }

    return (await res.json()) as T;
  } catch {
    // Quando o Supabase está pausado ou sem rede, retorna null de forma silenciosa e rápida
    return null;
  }
}

async function supabaseFetchWithCount<T>(
  restPathWithQuery: string,
  revalidateSeconds = 60
): Promise<{ data: T | null; total: number }> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${restPathWithQuery}`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Prefer: "count=exact",
      },
      signal: AbortSignal.timeout(3500),
      next: { revalidate: revalidateSeconds },
    });

    if (!res.ok) {
      return { data: null, total: 0 };
    }

    const contentRange = res.headers.get("content-range") || "";
    const rangeMatch = contentRange.match(/\/(\d+)$/);
    const data = (await res.json()) as T;
    const total = rangeMatch
      ? parseInt(rangeMatch[1], 10)
      : Array.isArray(data)
        ? data.length
        : 0;

    return { data, total };
  } catch {
    return { data: null, total: 0 };
  }
}

export async function getLatestNoticias(limit = 40): Promise<Noticia[]> {
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const data = await supabaseFetch<Noticia[]>(
    `noticias?select=${LIST_COLUMNS}&date=gte.${startIso}&order=date.desc&limit=${limit}`,
    60
  );
  return data || [];
}

export async function getNoticiasPaginated(
  page = 1,
  pageSize = 24
): Promise<PaginatedNoticiasResult> {
  const safePage = Math.max(1, Math.floor(page));
  const offset = (safePage - 1) * pageSize;
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const { data, total } = await supabaseFetchWithCount<Noticia[]>(
    `noticias?select=${LIST_COLUMNS}&date=gte.${startIso}&order=date.desc&limit=${pageSize}&offset=${offset}`,
    60
  );
  const items = data || [];
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return { items, total, page: safePage, pageSize, totalPages };
}

export async function getNoticiasByCategory(
  categoryName: string,
  limit = 40
): Promise<Noticia[]> {
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const encodedCat = encodeURIComponent(categoryName);
  const data = await supabaseFetch<Noticia[]>(
    `noticias?select=${LIST_COLUMNS}&category=eq.${encodedCat}&date=gte.${startIso}&order=date.desc&limit=${limit}`,
    60
  );
  return data || [];
}

export async function getNoticiasByCategoryPaginated(
  categoryName: string,
  page = 1,
  pageSize = 24
): Promise<PaginatedNoticiasResult> {
  const safePage = Math.max(1, Math.floor(page));
  const offset = (safePage - 1) * pageSize;
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const encodedCat = encodeURIComponent(categoryName);
  const { data, total } = await supabaseFetchWithCount<Noticia[]>(
    `noticias?select=${LIST_COLUMNS}&category=eq.${encodedCat}&date=gte.${startIso}&order=date.desc&limit=${pageSize}&offset=${offset}`,
    60
  );
  const items = data || [];
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return { items, total, page: safePage, pageSize, totalPages };
}

export async function getNoticiasByAuthor(
  authorName: string,
  limit = 24
): Promise<Noticia[]> {
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const encodedAuthor = encodeURIComponent(authorName.trim());
  const data = await supabaseFetch<Noticia[]>(
    `noticias?select=${LIST_COLUMNS}&author=ilike.${encodedAuthor}&date=gte.${startIso}&order=date.desc&limit=${limit}`,
    60
  );
  return data || [];
}

export async function getNoticiasByCity(
  cityName: string,
  limit = 40
): Promise<Noticia[]> {
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const safeTerm = encodeURIComponent(`*${cityName.trim().replace(/[,()]/g, " ")}*`);
  const data = await supabaseFetch<Noticia[]>(
    `noticias?select=${LIST_COLUMNS}&date=gte.${startIso}&or=(title.ilike.${safeTerm},summary.ilike.${safeTerm},content.ilike.${safeTerm})&order=date.desc&limit=${limit}`,
    60
  );
  return data || [];
}

export async function getNoticiasByCityPaginated(
  cityName: string,
  page = 1,
  pageSize = 24
): Promise<PaginatedNoticiasResult> {
  const safePage = Math.max(1, Math.floor(page));
  const offset = (safePage - 1) * pageSize;
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const safeTerm = encodeURIComponent(`*${cityName.trim().replace(/[,()]/g, " ")}*`);
  const { data, total } = await supabaseFetchWithCount<Noticia[]>(
    `noticias?select=${LIST_COLUMNS}&date=gte.${startIso}&or=(title.ilike.${safeTerm},summary.ilike.${safeTerm},content.ilike.${safeTerm})&order=date.desc&limit=${pageSize}&offset=${offset}`,
    60
  );
  const items = data || [];
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return { items, total, page: safePage, pageSize, totalPages };
}

export async function getNoticiaBySlug(slug: string): Promise<Noticia | null> {
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const encodedSlug = encodeURIComponent(slug);
  const data = await supabaseFetch<Noticia[]>(
    `noticias?select=*&slug=eq.${encodedSlug}&date=gte.${startIso}&limit=1`,
    60
  );
  if (!data || data.length === 0) return null;
  return data[0];
}

/**
 * Seleciona matérias semanticamente relacionadas por cidade de MT, editoria e tópicos em comum,
 * evitando repetir a mesma lista genérica da barra lateral.
 */
export async function getRelatedNoticias(
  article: Noticia,
  limit = 5
): Promise<Noticia[]> {
  const [sameCategory, recentPool] = await Promise.all([
    getNoticiasByCategory(article.category, 24),
    getLatestNoticias(30),
  ]);

  const targetSeo = analyzeArticleSeo(article);
  const targetCities = new Set(targetSeo.cities.map((c) => c.toLowerCase()));
  const targetTopics = new Set(targetSeo.topics.map((t) => t.toLowerCase()));
  const targetCat = (article.category || "").toLowerCase();

  const seen = new Set<string>([article.id]);
  const candidates: Noticia[] = [];
  for (const item of [...sameCategory, ...recentPool]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      candidates.push(item);
    }
  }

  const scored = candidates.map((item, idx) => {
    const itemSeo = analyzeArticleSeo(item);
    let score = 0;

    for (const city of itemSeo.cities) {
      if (targetCities.has(city.toLowerCase())) {
        score += 6;
      }
    }
    if ((item.category || "").toLowerCase() === targetCat) {
      score += 3;
    }
    for (const topic of itemSeo.topics) {
      if (targetTopics.has(topic.toLowerCase())) {
        score += 2;
      }
    }

    // Desempate favorece matérias mais recentes
    const recencyTieBreaker = Math.max(0, 1 - idx * 0.01);
    return { item, score: score + recencyTieBreaker };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}

export async function searchNoticias(query: string): Promise<Noticia[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const safeTerm = encodeURIComponent(`*${trimmed.replace(/[,()]/g, " ")}*`);
  const data = await supabaseFetch<Noticia[]>(
    `noticias?select=${LIST_COLUMNS}&date=gte.${startIso}&or=(title.ilike.${safeTerm},summary.ilike.${safeTerm},category.ilike.${safeTerm})&order=date.desc&limit=50`,
    0
  );
  return data || [];
}

export async function getAllNoticiasForSitemap(): Promise<
  Pick<Noticia, "slug" | "date" | "title" | "category">[]
> {
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const data = await supabaseFetch<
    Pick<Noticia, "slug" | "date" | "title" | "category">[]
  >(
    `noticias?select=slug,date,title,category&date=gte.${startIso}&order=date.desc&limit=1000`,
    300
  );
  return data || [];
}

export async function getRecentNoticias48h(): Promise<
  Pick<Noticia, "slug" | "date" | "title" | "category">[]
> {
  const startDate = new Date(getNewsStartDateIso());
  const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const effectiveMin =
    fortyEightHoursAgo > startDate ? fortyEightHoursAgo : startDate;

  const minIso = encodeURIComponent(effectiveMin.toISOString());
  const data = await supabaseFetch<
    Pick<Noticia, "slug" | "date" | "title" | "category">[]
  >(
    `noticias?select=slug,date,title,category&date=gte.${minIso}&order=date.desc&limit=1000`,
    120
  );
  return data || [];
}

export async function getActiveAnuncios(): Promise<AdsBySlot> {
  const empty: AdsBySlot = {
    megaTopo: [],
    intermediario: [],
    quadradoLateral: [],
    arranhaceu: [],
    stickyMobile: [],
  };

  interface RawAd {
    id: string;
    title: string | null;
    slot: string;
    type: string | null;
    image_url: string;
    link_url: string | null;
    active: boolean;
  }

  const rawAds = await supabaseFetch<RawAd[]>(
    `anuncios?select=id,title,slot,type,image_url,link_url,active&active=eq.true&order=created_at.desc`,
    60
  );

  if (!rawAds) return empty;

  for (const ad of rawAds) {
    if (!ad.active || !ad.image_url) continue;
    const slot = ad.slot as AdSlotName;
    if (empty[slot]) {
      empty[slot].push({
        id: ad.id,
        title: ad.title || "Publicidade",
        slot,
        type: ad.type === "video" ? "video" : "image",
        url: ad.image_url,
        link: ad.link_url || "https://wa.me/5565993044444",
        active: true,
      });
    }
  }

  return empty;
}
