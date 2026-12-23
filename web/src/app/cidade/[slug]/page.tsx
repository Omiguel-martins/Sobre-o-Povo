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
import { DEFAULT_ABSOLUTE_LOGO, SITE_URL } from "@/lib/categories";
import { MT_CITY_HUBS, getCityHubBySlug } from "@/lib/cities";
import {
  getActiveAnuncios,
  getLatestNoticias,
  getNoticiasByCityPaginated,
} from "@/lib/data";

export const revalidate = 60;
export const dynamicParams = true;

export function generateStaticParams() {
  return MT_CITY_HUBS.map((city) => ({ slug: city.slug }));
}

interface CityPageProps {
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
}: CityPageProps): Promise<Metadata> {
  const [{ slug }, { pagina }] = await Promise.all([params, searchParams]);
  const city = getCityHubBySlug(slug);
  if (!city) {
    return {
      title: "Cidade não encontrada",
      robots: { index: false, follow: false },
    };
  }

  const page = parsePageParam(pagina);
  const canonicalPath =
    page > 1 ? `/cidade/${city.slug}?pagina=${page}` : `/cidade/${city.slug}`;
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const pageTitle =
    page > 1
      ? `Notícias de ${city.name} (MT) — Página ${page}`
      : `Notícias de ${city.name} (MT) Hoje: Últimas Informações`;

  return {
    title: pageTitle,
    description: city.description,
    keywords: city.keywords,
    alternates: {
      canonical: canonicalPath,
      types: {
        "application/rss+xml": `${SITE_URL}/cidade/${city.slug}/rss.xml`,
      },
    },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: canonicalUrl,
      siteName: "Sobre o Povo",
      title: `${pageTitle} | Sobre o Povo`,
      description: city.description,
      images: [DEFAULT_ABSOLUTE_LOGO],
    },
    twitter: {
      card: "summary_large_image",
      title: `${pageTitle} | Sobre o Povo`,
      description: city.description,
      images: [DEFAULT_ABSOLUTE_LOGO],
    },
  };
}

export default async function CityPage({ params, searchParams }: CityPageProps) {
  const [{ slug }, { pagina }] = await Promise.all([params, searchParams]);
  const city = getCityHubBySlug(slug);
  if (!city) {
    notFound();
  }

  const requestedPage = parsePageParam(pagina);
  const PAGE_SIZE = 24;

  const [paginated, latestAll, ads] = await Promise.all([
    getNoticiasByCityPaginated(city.name, requestedPage, PAGE_SIZE),
    getLatestNoticias(6),
    getActiveAnuncios(),
  ]);

  const cityNoticias = paginated.items;
  const isFirstPage = paginated.page === 1;
  const featured =
    isFirstPage && cityNoticias.length > 0 ? cityNoticias[0] : null;
  const remaining = featured ? cityNoticias.slice(1) : cityNoticias;
  const canonicalUrl = `${SITE_URL}/cidade/${city.slug}`;

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": canonicalUrl,
        url: canonicalUrl,
        name: `Notícias de ${city.name} (MT) | Sobre o Povo`,
        description: city.description,
        inLanguage: "pt-BR",
        spatialCoverage: {
          "@type": "Place",
          name: `${city.name}, Mato Grosso, Brasil`,
        },
        isPartOf: {
          "@id": `${SITE_URL}/#website`,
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
            name: "Cidades",
            item: `${SITE_URL}/categoria/cidades`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: city.name,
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
        <Link href="/categoria/cidades">Cidades</Link>
        <span className="breadcrumbs-sep">/</span>
        <span>{city.name}</span>
      </nav>

      <section className="city-hub-header">
        <div className="city-hub-header-top">
          <div>
            <span className="city-hub-region-badge">📍 {city.region}</span>
            <h1 className="city-hub-title">
              Notícias de {city.name} (MT)
              {!isFirstPage &&
                ` — Página ${paginated.page} de ${paginated.totalPages}`}
            </h1>
          </div>
          <Link href="/categoria/cidades" className="clear-filter-btn">
            Todas as Cidades de MT
          </Link>
        </div>
        <p className="city-hub-intro">{city.intro}</p>

        <nav className="city-hub-pills" aria-label="Outras cidades de Mato Grosso">
          {MT_CITY_HUBS.map((hub) => (
            <Link
              key={hub.slug}
              href={`/cidade/${hub.slug}`}
              className={`city-pill ${hub.slug === city.slug ? "active" : ""}`}
            >
              {hub.name}
            </Link>
          ))}
        </nav>
      </section>

      <AdSpace slot="megaTopo" ads={ads.megaTopo} />

      <div className="home-layout fade-in">
        <div className="main-feed-column">
          {cityNoticias.length === 0 ? (
            <div className="error-state">
              <h2 className="error-title">
                Cobertura de {city.name} em atualização
              </h2>
              <p className="error-message">
                Ainda não há reportagens nesta página sobre{" "}
                <strong>{city.name}</strong>. Confira a editoria{" "}
                <Link
                  href="/categoria/cidades"
                  style={{ color: "var(--color-accent-orange)", fontWeight: 700 }}
                >
                  Cidades de Mato Grosso
                </Link>
                .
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
                basePath={`/cidade/${city.slug}`}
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
