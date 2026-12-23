import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSpace from "@/components/AdSpace";
import {
  FeaturedCard,
  NewsCard,
  SidebarLatest,
} from "@/components/NewsCards";
import Pagination from "@/components/Pagination";
import {
  CATEGORIES,
  DEFAULT_ABSOLUTE_LOGO,
  SITE_URL,
  getCategoryBySlug,
} from "@/lib/categories";
import {
  getActiveAnuncios,
  getLatestNoticias,
  getNoticiasByCategoryPaginated,
} from "@/lib/data";
import { getCategoryKeywords } from "@/lib/seo-keywords";
import { MT_CITY_HUBS } from "@/lib/cities";

export const revalidate = 60;
export const dynamicParams = true;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ pagina?: string }>;
}

function parsePageParam(raw?: string): number {
  const num = Number.parseInt(raw || "1", 10);
  return Number.isFinite(num) && num >= 1 ? num : 1;
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const [{ slug }, { pagina }] = await Promise.all([params, searchParams]);
  const cat = getCategoryBySlug(slug);
  if (!cat) {
    return { title: "Editoria não encontrada" };
  }

  const page = parsePageParam(pagina);
  const canonicalPath =
    page > 1 ? `/categoria/${cat.slug}?pagina=${page}` : `/categoria/${cat.slug}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const pageTitle =
    page > 1
      ? `${cat.name}: Notícias de Mato Grosso — Página ${page}`
      : `${cat.name}: Últimas Notícias de Mato Grosso`;
  const categoryKeywords = getCategoryKeywords(cat.name);

  return {
    title: pageTitle,
    description: cat.description,
    keywords: categoryKeywords,
    alternates: {
      canonical: canonicalPath,
      types: {
        "application/rss+xml": `${SITE_URL}/categoria/${cat.slug}/rss.xml`,
      },
    },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: canonicalUrl,
      title: `${pageTitle} | Sobre o Povo`,
      description: cat.description,
      images: [DEFAULT_ABSOLUTE_LOGO],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pageTitle} | Sobre o Povo`,
      description: cat.description,
      images: [DEFAULT_ABSOLUTE_LOGO],
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const [{ slug }, { pagina }] = await Promise.all([params, searchParams]);
  const cat = getCategoryBySlug(slug);
  if (!cat) {
    notFound();
  }

  const requestedPage = parsePageParam(pagina);
  const PAGE_SIZE = 24;

  const [paginated, latestAll, ads] = await Promise.all([
    getNoticiasByCategoryPaginated(cat.name, requestedPage, PAGE_SIZE),
    getLatestNoticias(6),
    getActiveAnuncios(),
  ]);

  const categoryNoticias = paginated.items;
  const isFirstPage = paginated.page === 1;
  const featured =
    isFirstPage && categoryNoticias.length > 0 ? categoryNoticias[0] : null;
  const remaining = featured ? categoryNoticias.slice(1) : categoryNoticias;
  const canonicalUrl = `${SITE_URL}/categoria/${cat.slug}`;

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": canonicalUrl,
        url: canonicalUrl,
        name: `${cat.name} | Sobre o Povo`,
        description: cat.description,
        inLanguage: "pt-BR",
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
            name: cat.name,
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />

      <nav className="breadcrumbs-nav" aria-label="Breadcrumb">
        <Link href="/">Início</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>{cat.name}</span>
      </nav>

      <div className="filter-info-bar">
        <h1 className="filter-title" style={{ fontSize: "1.15rem", margin: 0 }}>
          Editoria: <span>{cat.name}</span>
          {!isFirstPage && ` — Página ${paginated.page} de ${paginated.totalPages}`}
        </h1>
        <Link href="/" className="clear-filter-btn">
          Ver Todas as Editorias
        </Link>
      </div>

      {cat.slug === "cidades" && (
        <section className="city-strip-box" aria-label="Cobertura por cidade em Mato Grosso">
          <div className="city-strip-label">📍 Cobertura por Polo Regional de MT:</div>
          <nav className="city-hub-pills">
            {MT_CITY_HUBS.map((hub) => (
              <Link
                key={hub.slug}
                href={`/cidade/${hub.slug}`}
                className="city-pill"
              >
                {hub.name}
              </Link>
            ))}
          </nav>
        </section>
      )}

      <AdSpace slot="megaTopo" ads={ads.megaTopo} />

      <div className="home-layout fade-in">
        <div className="main-feed-column">
          {categoryNoticias.length === 0 ? (
            <div className="error-state">
              <h2 className="error-title">Nenhuma Notícia Encontrada</h2>
              <p className="error-message">
                Ainda não há reportagens nesta página da editoria{" "}
                <strong>{cat.name}</strong>. Confira nossas outras seções ou
                volte em breve!
              </p>
            </div>
          ) : (
            <>
              {featured && (
                <>
                  <FeaturedCard featured={featured} />
                  <AdSpace slot="intermediario" ads={ads.intermediario} />
                </>
              )}
              {remaining.length > 0 && (
                <div className="news-feed-grid">
                  {remaining.map((noticia) => (
                    <NewsCard key={noticia.id} noticia={noticia} />
                  ))}
                </div>
              )}

              <Pagination
                currentPage={paginated.page}
                totalPages={paginated.totalPages}
                basePath={`/categoria/${cat.slug}`}
              />
            </>
          )}
        </div>

        <aside className="sidebar">
          <AdSpace slot="quadradoLateral" ads={ads.quadradoLateral} />
          <SidebarLatest noticias={latestAll} />
          <AdSpace slot="arranhaceu" ads={ads.arranhaceu} />
        </aside>
      </div>
    </>
  );
}
