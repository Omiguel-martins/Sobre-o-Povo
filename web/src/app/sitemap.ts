import type { MetadataRoute } from "next";
import { AUTHORS } from "@/lib/authors";
import { CATEGORIES, SITE_URL } from "@/lib/categories";
import { MT_CITY_HUBS } from "@/lib/cities";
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
    ...MT_CITY_HUBS.map((city) => ({
      url: `${SITE_URL}/cidade/${city.slug}`,
      lastModified: now,
      changeFrequency: "hourly" as const,
      priority: 0.85,
    })),
    {
      url: `${SITE_URL}/quem-somos`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/politica-editorial`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...AUTHORS.map((author) => ({
      url: `${SITE_URL}/autor/${author.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.65,
    })),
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
