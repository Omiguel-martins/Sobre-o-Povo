import { getNewsStartDateIso } from "./supabase-browser";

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

export async function getLatestNoticias(limit = 40): Promise<Noticia[]> {
  const startIso = encodeURIComponent(getNewsStartDateIso());
  const data = await supabaseFetch<Noticia[]>(
    `noticias?select=${LIST_COLUMNS}&date=gte.${startIso}&order=date.desc&limit=${limit}`,
    60
  );
  return data || [];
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
