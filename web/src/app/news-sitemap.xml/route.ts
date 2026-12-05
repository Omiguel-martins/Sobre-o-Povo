import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/categories";
import { getRecentNoticias48h } from "@/lib/data";

export const revalidate = 120;

function escapeXml(str: string): string {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const articles = await getRecentNoticias48h();

  const itemsXml = articles
    .map((art) => {
      const pubDate = new Date(art.date).toISOString();
      return `  <url>
    <loc>${SITE_URL}/noticia/${escapeXml(art.slug)}</loc>
    <news:news>
      <news:publication>
        <news:name>Sobre o Povo</news:name>
        <news:language>pt</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${escapeXml(art.title)}</news:title>
    </news:news>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${itemsXml}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
    },
  });
}
