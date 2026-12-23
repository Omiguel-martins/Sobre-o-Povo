import { resolveAuthor } from "./authors";
import {
  DEFAULT_ABSOLUTE_LOGO,
  SITE_URL,
  getAbsoluteImageUrl,
  hasRealNewsImage,
} from "./categories";
import type { Noticia } from "./data";

function escapeXml(str: string): string {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function inferImageMime(url: string): string {
  const lower = url.toLowerCase();
  if (lower.includes(".webp")) return "image/webp";
  if (lower.includes(".png")) return "image/png";
  return "image/jpeg";
}

export interface RssFeedOptions {
  title: string;
  description: string;
  feedUrl: string;
  linkUrl: string;
  articles: Noticia[];
}

export function buildRssXml(options: RssFeedOptions): string {
  const { title, description, feedUrl, linkUrl, articles } = options;
  const lastBuildDate =
    articles.length > 0
      ? new Date(articles[0].date).toUTCString()
      : new Date().toUTCString();

  const itemsXml = articles
    .map((art) => {
      const articleUrl = `${SITE_URL}/noticia/${art.slug}`;
      const pubDate = new Date(art.date).toUTCString();
      const authorInfo = resolveAuthor(art.author);
      const realImage = hasRealNewsImage(art.image)
        ? getAbsoluteImageUrl(art.image)
        : null;
      const mediaTag = realImage
        ? `\n      <media:content url="${escapeXml(realImage)}" medium="image" type="${inferImageMime(realImage)}" />`
        : "";

      return `    <item>
      <title>${escapeXml(art.title)}</title>
      <link>${escapeXml(articleUrl)}</link>
      <guid isPermaLink="true">${escapeXml(articleUrl)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(art.category)}</category>
      <dc:creator>${escapeXml(authorInfo.displayName)}</dc:creator>
      <description>${escapeXml(art.summary || art.title)}</description>${mediaTag}
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:atom="http://www.w3.org/2005/Atom"
     xmlns:dc="http://purl.org/dc/elements/1.1/"
     xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(linkUrl)}</link>
    <description>${escapeXml(description)}</description>
    <language>pt-BR</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <image>
      <url>${escapeXml(DEFAULT_ABSOLUTE_LOGO)}</url>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(linkUrl)}</link>
    </image>
${itemsXml}
  </channel>
</rss>`;
}
