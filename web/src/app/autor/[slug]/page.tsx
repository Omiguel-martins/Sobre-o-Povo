import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsCard } from "@/components/NewsCards";
import {
  AUTHORS,
  buildPersonJsonLd,
  getAuthorBySlug,
} from "@/lib/authors";
import { DEFAULT_ABSOLUTE_LOGO, SITE_URL } from "@/lib/categories";
import { getLatestNoticias, getNoticiasByAuthor } from "@/lib/data";

export const revalidate = 120;

export function generateStaticParams() {
  return AUTHORS.map((author) => ({ slug: author.slug }));
}

interface AuthorPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: AuthorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);

  if (!author) {
    return {
      title: "Autor não encontrado",
      robots: { index: false, follow: false },
    };
  }

  const canonicalUrl = `${SITE_URL}/autor/${author.slug}`;
  const pageTitle = `${author.name} — ${author.role}`;

  return {
    title: pageTitle,
    description: author.bio,
    alternates: {
      canonical: `/autor/${author.slug}`,
    },
    openGraph: {
      type: "profile",
      locale: "pt_BR",
      url: canonicalUrl,
      siteName: "Sobre o Povo",
      title: `${pageTitle} | Sobre o Povo`,
      description: author.bio,
      images: [DEFAULT_ABSOLUTE_LOGO],
    },
    twitter: {
      card: "summary",
      title: `${pageTitle} | Sobre o Povo`,
      description: author.bio,
      images: [DEFAULT_ABSOLUTE_LOGO],
    },
  };
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);

  if (!author) {
    notFound();
  }

  const [authoredNews, supervisedNews] = await Promise.all([
    getNoticiasByAuthor(author.name, 24),
    author.isChiefEditor ? getLatestNoticias(12) : Promise.resolve([]),
  ]);

  const authoredIds = new Set(authoredNews.map((item) => item.id));
  const extraSupervised = supervisedNews.filter((item) => !authoredIds.has(item.id));
  const canonicalUrl = `${SITE_URL}/autor/${author.slug}`;

  const profileJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": canonicalUrl,
        url: canonicalUrl,
        name: `${author.name} — ${author.role} | Sobre o Povo`,
        inLanguage: "pt-BR",
        mainEntity: buildPersonJsonLd(author),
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
            name: "Quem Somos",
            item: `${SITE_URL}/quem-somos`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: author.name,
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileJsonLd) }}
      />

      <nav className="breadcrumbs-nav" aria-label="Breadcrumb">
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <Link href="/quem-somos">Quem Somos</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>{author.name}</span>
      </nav>

      <section className="author-profile-card">
        <div className="author-avatar" aria-hidden="true">
          {author.initials}
        </div>
        <div className="author-profile-body">
          <span className="author-role-badge">{author.role}</span>
          <h1 className="author-profile-name">{author.name}</h1>
          <p className="author-profile-meta">
            <span>📍 {author.location}</span>
            <span>&bull;</span>
            <span>{author.credentials}</span>
          </p>
          <p className="author-profile-bio">{author.bio}</p>

          <div className="author-profile-links">
            {author.instagramUrl && author.instagramHandle && (
              <a
                href={author.instagramUrl}
                target="_blank"
                rel="noopener noreferrer me"
                className="author-link-pill"
              >
                Instagram: {author.instagramHandle}
              </a>
            )}
            <a href={`mailto:${author.email}`} className="author-link-pill">
              E-mail: {author.email}
            </a>
            <Link href="/politica-editorial" className="author-link-pill">
              Política Editorial
            </Link>
          </div>
        </div>
      </section>

      {authoredNews.length > 0 && (
        <section className="related-articles-section" style={{ marginTop: "2rem" }}>
          <h2 className="related-articles-title">
            Matérias assinadas por {author.name}
          </h2>
          <div className="news-feed-grid">
            {authoredNews.map((noticia) => (
              <NewsCard key={noticia.id} noticia={noticia} />
            ))}
          </div>
        </section>
      )}

      {author.isChiefEditor && extraSupervised.length > 0 && (
        <section className="related-articles-section" style={{ marginTop: "2rem" }}>
          <h2 className="related-articles-title">
            {authoredNews.length > 0
              ? "Últimas reportagens sob edição geral da redação"
              : "Reportagens recentes sob edição geral de Miguel Martins"}
          </h2>
          <div className="news-feed-grid">
            {extraSupervised.map((noticia) => (
              <NewsCard key={noticia.id} noticia={noticia} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
