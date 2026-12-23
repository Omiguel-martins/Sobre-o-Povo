import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSpace from "@/components/AdSpace";
import { NewsCard, SidebarLatest } from "@/components/NewsCards";
import {
  CHIEF_EDITOR,
  buildArticleAuthorJsonLd,
  buildPersonJsonLd,
  resolveAuthor,
} from "@/lib/authors";
import {
  DEFAULT_ABSOLUTE_LOGO,
  SITE_URL,
  canOptimizeImage,
  formatFriendlyDate,
  getAbsoluteImageUrl,
  getCategoryColor,
  getCategorySlugByName,
  getValidNewsImage,
  hasRealNewsImage,
} from "@/lib/categories";
import {
  getActiveAnuncios,
  getLatestNoticias,
  getNoticiaBySlug,
  getRelatedNoticias,
} from "@/lib/data";
import { analyzeArticleSeo } from "@/lib/seo-keywords";
import { getCityHubByName } from "@/lib/cities";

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
  const primaryCityHub = getCityHubByName(seo.primaryCity);
  const authorInfo = resolveAuthor(article.author);

  return {
    title: article.title,
    description: article.summary || article.title,
    keywords: seo.keywords,
    authors: [{ name: authorInfo.displayName, url: authorInfo.absoluteUrl }],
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
      authors: [authorInfo.absoluteUrl],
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

/**
 * Divide o HTML do corpo após o 2º parágrafo para inserir links internos contextuais no meio da leitura.
 */
function splitHtmlAfterSecondParagraph(html: string): [string, string] {
  const regex = /<\/p>/gi;
  let match: RegExpExecArray | null = null;
  let count = 0;

  while ((match = regex.exec(html)) !== null) {
    count += 1;
    if (count === 2) {
      const splitIndex = match.index + match[0].length;
      const tail = html.slice(splitIndex).trim();
      if (tail.length > 60) {
        return [html.slice(0, splitIndex), tail];
      }
      break;
    }
  }

  return [html, ""];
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
  const hasRealImg = hasRealNewsImage(article.image);
  const heroImg = getValidNewsImage(article.image);
  const absoluteHeroImg = getAbsoluteImageUrl(article.image);
  const publishedIso = new Date(article.date).toISOString();
  const bodyHtml = formatBodyHtml(article.content);
  const [bodyFirstPart, bodySecondPart] = splitHtmlAfterSecondParagraph(bodyHtml);
  const seo = analyzeArticleSeo(article);
  const primaryCityHub = getCityHubByName(seo.primaryCity);
  const authorInfo = resolveAuthor(article.author);
  const relatedPool = await getRelatedNoticias(article, 5);

  // Até 2 links contextuais no meio do artigo e 3 cards diferentes no "Leia Também"
  const inlineLinks = relatedPool.slice(0, 2);
  const inlineIds = new Set(inlineLinks.map((n) => n.id));
  const relatedCards = relatedPool.filter((n) => !inlineIds.has(n.id)).slice(0, 3);
  const bottomRelated =
    relatedCards.length >= 2 ? relatedCards : relatedPool.slice(0, 3);

  const sidebarLatest = latestAll
    .filter((n) => n.id !== article.id)
    .slice(0, 6);

  const inlineBoxContextLabel = seo.primaryCity
    ? `Mais notícias sobre ${seo.primaryCity}`
    : `Veja também em ${article.category}`;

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
        ...(hasRealImg
          ? {
              image: [
                {
                  "@type": "ImageObject",
                  url: absoluteHeroImg,
                },
              ],
            }
          : {}),
        datePublished: publishedIso,
        dateModified: publishedIso,
        articleSection: article.category,
        keywords: seo.keywords,
        ...(contentLocation ? { contentLocation } : {}),
        inLanguage: "pt-BR",
        author: buildArticleAuthorJsonLd(article.author),
        editor: buildPersonJsonLd(CHIEF_EDITOR),
        publisher: {
          "@type": "NewsMediaOrganization",
          "@id": `${SITE_URL}/#organization`,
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

  const figcaptionText = seo.primaryCity
    ? `${article.title} — Cobertura ${seo.primaryCity}, MT`
    : article.title;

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
              <div className="article-badges-row">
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
                {primaryCityHub && (
                  <Link
                    href={`/cidade/${primaryCityHub.slug}`}
                    className="city-location-badge"
                  >
                    📍 {primaryCityHub.name}
                  </Link>
                )}
              </div>
              <h1 className="article-title">{article.title}</h1>
              {article.summary && (
                <p className="article-subtitle">{article.summary}</p>
              )}
              <div className="article-meta">
                <span className="meta-author">
                  Por{" "}
                  <Link href={authorInfo.href} className="meta-author-link">
                    <strong>{authorInfo.displayName}</strong>
                  </Link>
                  {!authorInfo.isPerson && (
                    <>
                      {" "}
                      &bull; Edição:{" "}
                      <Link
                        href={`/autor/${CHIEF_EDITOR.slug}`}
                        className="meta-author-link"
                      >
                        <strong>{CHIEF_EDITOR.name}</strong>
                      </Link>
                    </>
                  )}
                </span>
                <span>&bull;</span>
                <time className="meta-date" dateTime={publishedIso}>
                  Publicado em {formatFriendlyDate(article.date)}
                </time>
              </div>
            </header>

            {hasRealImg && (
              <figure className="article-hero-figure">
                <Image
                  className="article-hero-img"
                  src={heroImg}
                  alt={article.title}
                  width={1200}
                  height={675}
                  priority
                  sizes="(max-width: 992px) 100vw, 820px"
                  unoptimized={!canOptimizeImage(heroImg)}
                />
                <figcaption className="article-figcaption">
                  {figcaptionText}
                </figcaption>
              </figure>
            )}

            <div
              className="article-body"
              dangerouslySetInnerHTML={{ __html: bodyFirstPart }}
            />

            {inlineLinks.length > 0 && (
              <aside
                className="inline-related-box"
                aria-label={inlineBoxContextLabel}
              >
                <div className="inline-related-heading">
                  {inlineBoxContextLabel}
                </div>
                <ul className="inline-related-list">
                  {inlineLinks.map((item) => (
                    <li key={item.id}>
                      <Link href={`/noticia/${item.slug}`}>{item.title}</Link>
                    </li>
                  ))}
                </ul>
                {primaryCityHub && (
                  <div className="inline-related-hub-wrap">
                    <Link
                      href={`/cidade/${primaryCityHub.slug}`}
                      className="inline-related-hub-link"
                    >
                      Ver todas as notícias de {primaryCityHub.name} (MT) →
                    </Link>
                  </div>
                )}
              </aside>
            )}

            {bodySecondPart && (
              <div
                className="article-body"
                dangerouslySetInnerHTML={{ __html: bodySecondPart }}
              />
            )}

            {article.credits && (
              <footer className="article-credits-box">
                <div className="article-credits-title">
                  Envolvidos e Ficha Técnica
                </div>
                <p style={{ whiteSpace: "pre-line" }}>{article.credits}</p>
              </footer>
            )}

            {/* Box de Autoria / Edição Responsável (E-E-A-T) */}
            <aside className="article-author-box" aria-label="Sobre o editor responsável">
              <div className="article-author-avatar" aria-hidden="true">
                {CHIEF_EDITOR.initials}
              </div>
              <div className="article-author-details">
                <div className="article-author-label">
                  {authorInfo.profile?.slug === CHIEF_EDITOR.slug
                    ? "Sobre o autor"
                    : "Supervisão editorial"}
                </div>
                <Link
                  href={`/autor/${CHIEF_EDITOR.slug}`}
                  className="article-author-name"
                >
                  {CHIEF_EDITOR.name} — {CHIEF_EDITOR.role}
                </Link>
                <p className="article-author-bio">{CHIEF_EDITOR.bio}</p>
              </div>
            </aside>
          </article>

          <div style={{ marginTop: "2rem" }}>
            <AdSpace slot="intermediario" ads={ads.intermediario} />
          </div>

          {bottomRelated.length > 0 && (
            <section className="related-articles-section">
              <h2 className="related-articles-title">
                Leia Também em {article.category}
              </h2>
              <div className="news-feed-grid">
                {bottomRelated.map((item) => (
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
