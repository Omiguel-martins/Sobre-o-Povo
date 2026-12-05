"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCategorySlugByName } from "@/lib/categories";

export default function LegacyHashRedirect() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    if (!hash || !hash.startsWith("#/")) return;

    const cleanPath = hash.slice(1).split("?")[0];

    if (cleanPath === "/" || cleanPath === "") {
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }

    if (cleanPath.startsWith("/noticia/")) {
      const slug = cleanPath.replace(/^\/noticia\//, "").replace(/\/$/, "");
      if (slug) {
        router.replace(`/noticia/${slug}`);
      }
      return;
    }

    if (cleanPath.startsWith("/categoria/")) {
      const rawCat = decodeURIComponent(
        cleanPath.replace(/^\/categoria\//, "").replace(/\/$/, "")
      );
      const catSlug = getCategorySlugByName(rawCat);
      router.replace(`/categoria/${catSlug}`);
      return;
    }

    if (cleanPath === "/manager") {
      router.replace("/manager");
      return;
    }

    if (cleanPath.startsWith("/busca/")) {
      const term = decodeURIComponent(cleanPath.replace(/^\/busca\//, ""));
      router.replace(`/busca?q=${encodeURIComponent(term)}`);
      return;
    }

    // Antigo /vagas ou /anunciar-vaga redireciona para a Home
    if (cleanPath === "/vagas" || cleanPath === "/anunciar-vaga") {
      router.replace("/");
    }
  }, [router]);

  return null;
}
