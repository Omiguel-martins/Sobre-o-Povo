import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSpace from "@/components/AdSpace";
import { NewsCard, SidebarLatest } from "@/components/NewsCards";
import {
  DEFAULT_ABSOLUTE_LOGO,
  SITE_URL,
  formatFriendlyDate,
  getAbsoluteImageUrl,
  getCategoryColor,
  getCategorySlugByName,
  getValidNewsImage,
} from "@/lib/categories";
import {
  getActiveAnuncios,
  getLatestNoticias,
  getNoticiaBySlug,
} from "@/lib/data";
import { analyzeArticleSeo } from "@/lib/seo-keywords";

export const revalidate = 60;
export const dynamicParams = true;

export function generateStaticParams() {
  return [];
}

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getNoticiaBySlug(slug);

  if (!article) {
    return {
      title: "Notícia não encontrada",
      robots: { index: false, follow: false },
    };
  }

  const canonicalUrl = `${SITE_URL}/noticia/${article.slug}`;
  const ogImage = getAbsoluteImageUrl(article.image);
  const publishedIso = new Date(article.date).toISOString();
  const seo = analyzeArticleSeo(article);

  return {
    title: article.title,
    description: article.summary || article.title,
    keywords: seo.keywords,
    authors: [{ name: article.author || "Redação Sobre o Povo" }],
    alternates: {
      canonical: `/noticia/${article.slug}`,
    },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      url: canonicalUrl,
      siteName: "Sobre o Povo",
      title: article.title,
      description: article.summary || article.title,
      publishedTime: publishedIso,
      modifiedTime: publishedIso,
      section: article.category,
      tags: seo.keywords,
      authors: [article.author || "Redação Sobre o Povo"],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 675,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.summary || article.title,
      images: [ogImage],
    },
    other: {
      news_keywords: seo.keywords.join(", "),
    },
  };
}

function formatBodyHtml(rawContent?: string): string {
  if (!rawContent) return "";
  const isHtml = /<[a-z][\s\S]*>/i.test(rawContent);
  if (isHtml) return rawContent;
  return `<p>${rawContent.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br />")}</p>`;
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const [article, latestAll, ads] = await Promise.all([
    getNoticiaBySlug(slug),
    getLatestNoticias(8),
    getActiveAnuncios(),
  ]);

  if (!article) {
    notFound();
  }

  const catSlug = getCategorySlugByName(article.category);
  const canonicalUrl = `${SITE_URL}/noticia/${article.slug}`;
  const heroImg = getValidNewsImage(article.image);
  const absoluteHeroImg = getAbsoluteImageUrl(article.image);
  const publishedIso = new Date(article.date).toISOString();
  const bodyHtml = formatBodyHtml(article.content);
  const seo = analyzeArticleSeo(article);

  const related = latestAll
    .filter((n) => n.id !== article.id)
    .slice(0, 3);
  const sidebarLatest = latestAll
    .filter((n) => n.id !== article.id)
    .slice(0, 6);

  const contentLocation = seo.primaryCity
    ? {
        "@type": "Place",
        name: `${seo.primaryCity}, Mato Grosso, Brasil`,
      }
    : seo.isRegional
      ? {
          "@type": "Place",
          name: "Mato Grosso, Brasil",
        }
      : undefined;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        headline: article.title,
        description: article.summary || article.title,
        image: [absoluteHeroImg],
        datePublished: publishedIso,
        dateModified: publishedIso,
        articleSection: article.category,
        keywords: seo.keywords,
        ...(contentLocation ? { contentLocation } : {}),
        inLanguage: "pt-BR",
        author: {
          "@type": "Person",
          name: article.author || "Redação Sobre o Povo",
          url: `${SITE_URL}/quem-somos`,
        },
        publisher: {
          "@type": "NewsMediaOrganization",
          name: "Sobre o Povo",
          url: SITE_URL,
          logo: {
            "@type": "ImageObject",
            url: DEFAULT_ABSOLUTE_LOGO,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Início",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: article.category,
            item: `${SITE_URL}/categoria/${catSlug}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <AdSpace slot="megaTopo" ads={ads.megaTopo} />

      <nav className="breadcrumbs-nav" aria-label="Breadcrumb">
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <Link href={`/categoria/${catSlug}`}>{article.category}</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>{article.title}</span>
      </nav>

      <div className="article-with-sidebar">
        <div>
          <article className="article-page">
            <Link href="/" className="article-back-link">
              ← Voltar para a Página Inicial
            </Link>

            <header className="article-header">
              <Link href={`/categoria/${catSlug}`}>
                <span
                  className="category-badge"
                  style={{
                    backgroundColor: getCategoryColor(article.category),
                  }}
                >
                  {article.category}
                </span>
              </Link>
              <h1 className="article-title">{article.title}</h1>
              {article.summary && (
                <p className="article-subtitle">{article.summary}</p>
              )}
              <div className="article-meta">
                <span className="meta-author">
                  Por <strong>{article.author || "Redação"}</strong>
                </span>
                <span>&bull;</span>
                <time className="meta-date" dateTime={publishedIso}>
                  Publicado em {formatFriendlyDate(article.date)}
                </time>
              </div>
            </header>

            <figure style={{ margin: 0 }}>
              <img
                className="article-hero-img"
                src={heroImg}
                alt={article.title}
                fetchPriority="high"
              />
            </figure>

            <div
              className="article-body"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />

            {article.credits && (
              <footer className="article-credits-box">
                <div className="article-credits-title">
                  Envolvidos e Ficha Técnica
                </div>
                <p style={{ whiteSpace: "pre-line" }}>{article.credits}</p>
              </footer>
            )}
          </article>

          <div style={{ marginTop: "2rem" }}>
            <AdSpace slot="intermediario" ads={ads.intermediario} />
          </div>

          {related.length > 0 && (
            <section className="related-articles-section">
              <h2 className="related-articles-title">Leia Também</h2>
              <div className="news-feed-grid">
                {related.map((item) => (
                  <NewsCard key={item.id} noticia={item} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="sidebar">
          <AdSpace slot="quadradoLateral" ads={ads.quadradoLateral} />
          <SidebarLatest noticias={sidebarLatest} />
          <AdSpace slot="arranhaceu" ads={ads.arranhaceu} />
        </aside>
      </div>
    </>
  );
}
