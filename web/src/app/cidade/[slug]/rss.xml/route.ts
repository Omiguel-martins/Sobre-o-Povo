import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/categories";
import { getCityHubBySlug } from "@/lib/cities";
import { getNoticiasByCity } from "@/lib/data";
import { buildRssXml } from "@/lib/rss";

export const revalidate = 120;

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const city = getCityHubBySlug(slug);

  if (!city) {
    return new NextResponse("Cidade não encontrada", { status: 404 });
  }

  const articles = await getNoticiasByCity(city.name, 40);
  const xml = buildRssXml({
    title: `Notícias de ${city.name} (MT) — Sobre o Povo`,
    description: city.description,
    feedUrl: `${SITE_URL}/cidade/${city.slug}/rss.xml`,
    linkUrl: `${SITE_URL}/cidade/${city.slug}`,
    articles,
  });

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
    },
  });
}
