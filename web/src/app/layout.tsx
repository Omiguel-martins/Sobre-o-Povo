import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Lora, Montserrat } from "next/font/google";
import "./portal.css";
import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StickyMobileBanner from "@/components/StickyMobileBanner";
import LegacyHashRedirect from "@/components/LegacyHashRedirect";
import { getActiveAnuncios } from "@/lib/data";
import {
  COMMERCIAL_WHATSAPP_NUMBER,
  DEFAULT_ABSOLUTE_LOGO,
  SITE_URL,
} from "@/lib/categories";
import {
  CHIEF_EDITOR,
  EDITORIAL_EMAIL,
  HEADQUARTERS_CITY,
  HEADQUARTERS_STATE,
  OFFICIAL_INSTAGRAM_URL,
} from "@/lib/authors";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Sobre o Povo Mato Grosso: Notícias de Cuiabá, Rondonópolis e Região",
    template: "%s | Sobre o Povo",
  },
  description:
    "Últimas notícias de Cuiabá, Várzea Grande, Rondonópolis e todo o estado de Mato Grosso. Cobertura em tempo real de política, economia, cidades, polícia e cultura.",
  keywords: [
    "portal de notícias mt",
    "notícias de mato grosso",
    "cuiabá notícias",
    "rondonópolis notícias",
    "várzea grande",
    "jornalismo regional mt",
    "sobre o povo",
  ],
  authors: [{ name: "Redação Sobre o Povo", url: SITE_URL }],
  publisher: "Sobre o Povo",
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": `${SITE_URL}/rss.xml`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE_URL,
    siteName: "Sobre o Povo",
    title:
      "Sobre o Povo Mato Grosso: Notícias de Cuiabá, Rondonópolis e Região",
    description:
      "Últimas notícias de Cuiabá e todo o estado de Mato Grosso: cotidiano, cidades, política, economia e cultura.",
    images: [
      {
        url: DEFAULT_ABSOLUTE_LOGO,
        width: 512,
        height: 512,
        alt: "Sobre o Povo Mato Grosso",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Sobre o Povo Mato Grosso: Notícias de Cuiabá, Rondonópolis e Região",
    description:
      "Últimas notícias de Cuiabá e todo o estado de Mato Grosso: cotidiano, cidades, política, economia e cultura.",
    images: [DEFAULT_ABSOLUTE_LOGO],
  },
  icons: {
    icon: "/assets/logosemfundo.png",
    apple: "/assets/logosemfundo.png",
  },
  other: {
    "google-adsense-account": "ca-pub-7191084163606069",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = saved === 'dark' || (!saved && prefersDark) ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const ads = await getActiveAnuncios();

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsMediaOrganization",
        "@id": `${SITE_URL}/#organization`,
        name: "Sobre o Povo",
        alternateName: "Sobre o Povo Mato Grosso",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: DEFAULT_ABSOLUTE_LOGO,
        },
        description:
          "Portal de notícias regional de Mato Grosso com sede em Rondonópolis e cobertura de cidades, política, economia, cultura e cotidiano.",
        email: EDITORIAL_EMAIL,
        address: {
          "@type": "PostalAddress",
          addressLocality: HEADQUARTERS_CITY,
          addressRegion: HEADQUARTERS_STATE,
          addressCountry: "BR",
        },
        founder: {
          "@type": "Person",
          "@id": `${SITE_URL}/autor/${CHIEF_EDITOR.slug}#person`,
          name: CHIEF_EDITOR.name,
          url: `${SITE_URL}/autor/${CHIEF_EDITOR.slug}`,
        },
        publishingPrinciples: `${SITE_URL}/politica-editorial`,
        correctionsPolicy: `${SITE_URL}/politica-editorial#correcoes`,
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "editorial",
            email: EDITORIAL_EMAIL,
            telephone: `+${COMMERCIAL_WHATSAPP_NUMBER}`,
            areaServed: "BR-MT",
            availableLanguage: ["Portuguese"],
          },
        ],
        sameAs: [OFFICIAL_INSTAGRAM_URL],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: "Sobre o Povo",
        inLanguage: "pt-BR",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/busca?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${inter.variable} ${lora.variable} ${montserrat.variable}`}
    >
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7191084163606069"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body>
        {/* Google Analytics GA4 & Google Ads */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-RB6KX48ZEV"
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-RB6KX48ZEV');
            gtag('config', 'AW-11243949757');

            // Event snippet for Compra (2) conversion page
            gtag('event', 'conversion', {
                'send_to': 'AW-11243949757/7xkHCMqhu-4YEL2dxPEp',
                'transaction_id': ''
                // 'new_customer': true /* calculate dynamically, populate with true/false */,
            });
          `}
        </Script>

        <LegacyHashRedirect />
        <Header />

        <main className="container main-content" id="main-content">
          {children}
        </main>

        <Footer />
        <StickyMobileBanner ads={ads.stickyMobile} />
      </body>
    </html>
  );
}
