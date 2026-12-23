import Image from "next/image";
import Link from "next/link";
import { Noticia } from "@/lib/data";
import {
  canOptimizeImage,
  formatFriendlyDate,
  getCategoryColor,
  getValidNewsImage,
} from "@/lib/categories";
import { resolveAuthor } from "@/lib/authors";

interface FeaturedCardProps {
  featured: Noticia;
  bullets?: Noticia[];
}

export function FeaturedCard({ featured, bullets = [] }: FeaturedCardProps) {
  const imgSrc = getValidNewsImage(featured.image);
  const articleHref = `/noticia/${featured.slug}`;
  const authorInfo = resolveAuthor(featured.author);

  return (
    <article className="featured-card">
      <div className="featured-img-container">
        <span
          className="category-badge"
          style={{ backgroundColor: getCategoryColor(featured.category) }}
        >
          {featured.category}
        </span>
        <Image
          className="featured-img"
          src={imgSrc}
          alt={featured.title}
          fill
          priority
          sizes="(max-width: 992px) 100vw, 820px"
          unoptimized={!canOptimizeImage(imgSrc)}
        />
      </div>

      <div className="featured-content">
        <h2 className="featured-title">
          <Link href={articleHref} className="stretched-link">
            {featured.title}
          </Link>
        </h2>
        <p className="featured-summary">{featured.summary}</p>
        <div className="article-meta">
          <span className="meta-author">Por {authorInfo.displayName}</span>
          <span>&bull;</span>
          <time className="meta-date" dateTime={featured.date}>
            {formatFriendlyDate(featured.date)}
          </time>
        </div>

        {bullets.length > 0 && (
          <ul className="featured-bullets">
            {bullets.map((b) => (
              <li key={b.id}>
                <Link href={`/noticia/${b.slug}`}>{b.title}</Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export function NewsCard({ noticia }: { noticia: Noticia }) {
  const validImg = getValidNewsImage(noticia.image);
  const articleHref = `/noticia/${noticia.slug}`;
  const authorInfo = resolveAuthor(noticia.author);

  return (
    <article className="news-card">
      <Link
        href={articleHref}
        className="news-img-container"
        style={{ position: "relative", display: "block" }}
      >
        <Image
          src={validImg}
          alt={noticia.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 240px"
          unoptimized={!canOptimizeImage(validImg)}
        />
      </Link>
      <div className="news-card-content">
        <span
          className="category-badge"
          style={{ backgroundColor: getCategoryColor(noticia.category) }}
        >
          {noticia.category}
        </span>
        <Link href={articleHref}>
          <h3 className="news-title">{noticia.title}</h3>
        </Link>
        <p className="news-summary">{noticia.summary}</p>
        <div className="meta-info">
          <span className="meta-author">Por {authorInfo.displayName}</span>
          <time className="meta-date" dateTime={noticia.date}>
            {formatFriendlyDate(noticia.date)}
          </time>
        </div>
      </div>
    </article>
  );
}

export function SidebarLatest({ noticias }: { noticias: Noticia[] }) {
  return (
    <div className="widget-box">
      <h2 className="widget-title">Mais Recentes</h2>
      {noticias.length === 0 ? (
        <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
          Novas matérias em atualização pela redação.
        </p>
      ) : (
        <div className="latest-list">
          {noticias.map((noticia) => (
            <div className="latest-item" key={noticia.id}>
              <div className="latest-meta">
                <span
                  className="latest-category"
                  style={{ color: getCategoryColor(noticia.category) }}
                >
                  {noticia.category}
                </span>
                <time className="latest-time" dateTime={noticia.date}>
                  {formatFriendlyDate(noticia.date)}
                </time>
              </div>
              <Link href={`/noticia/${noticia.slug}`}>
                <h3 className="latest-title">{noticia.title}</h3>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
