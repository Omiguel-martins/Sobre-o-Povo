import { NextResponse } from "next/server";
import { SITE_URL, getCategoryBySlug } from "@/lib/categories";
import { getNoticiasByCategory } from "@/lib/data";
import { buildRssXml } from "@/lib/rss";

export const revalidate = 120;

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const cat = getCategoryBySlug(slug);

  if (!cat) {
    return new NextResponse("Editoria não encontrada", { status: 404 });
  }

  const articles = await getNoticiasByCategory(cat.name, 40);
  const xml = buildRssXml({
    title: `${cat.name} — Sobre o Povo`,
    description: cat.description,
    feedUrl: `${SITE_URL}/categoria/${cat.slug}/rss.xml`,
    linkUrl: `${SITE_URL}/categoria/${cat.slug}`,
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
