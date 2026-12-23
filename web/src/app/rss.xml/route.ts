import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/categories";
import { getLatestNoticias } from "@/lib/data";
import { buildRssXml } from "@/lib/rss";

export const revalidate = 120;

export async function GET() {
  const articles = await getLatestNoticias(40);
  const xml = buildRssXml({
    title: "Sobre o Povo — Notícias de Mato Grosso e do Brasil",
    description:
      "Últimas notícias de Rondonópolis, Cuiabá, Várzea Grande e todo o estado de Mato Grosso.",
    feedUrl: `${SITE_URL}/rss.xml`,
    linkUrl: `${SITE_URL}/`,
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
