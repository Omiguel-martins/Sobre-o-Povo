import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Serve diretamente do CDN do Supabase (imagens já otimizadas em WebP via sharp no scraper),
    // evitando o limite da cota gratuita do Vercel Image Optimization (HTTP 402).
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "sobreopovo.com.br",
      },
      {
        protocol: "https",
        hostname: "www.sobreopovo.com.br",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
