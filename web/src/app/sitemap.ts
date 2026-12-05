import type { MetadataRoute } from "next";
import { CATEGORIES, SITE_URL } from "@/lib/categories";
import { getAllNoticiasForSitemap } from "@/lib/data";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const noticias = await getAllNoticiasForSitemap();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: noticias[0] ? new Date(noticias[0].date) : now,
      changeFrequency: "hourly",
      priority: 1.0,
    },
    ...CATEGORIES.map((cat) => ({
      url: `${SITE_URL}/categoria/${cat.slug}`,
      lastModified: now,
      changeFrequency: "hourly" as const,
      priority: 0.85,
    })),
    {
      url: `${SITE_URL}/quem-somos`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/fale-conosco`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/politica-de-privacidade`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/termos-de-uso`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const newsEntries: MetadataRoute.Sitemap = noticias.map((item) => ({
    url: `${SITE_URL}/noticia/${item.slug}`,
    lastModified: new Date(item.date),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticEntries, ...newsEntries];
}
