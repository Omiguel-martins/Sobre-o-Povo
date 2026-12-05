"use client";

import React, { useEffect, useState } from "react";
import { AdItem } from "@/lib/data";

interface StickyMobileBannerProps {
  ads: AdItem[];
}

const MOBILE_WHATSAPP_URL =
  "https://wa.me/5565993044444?text=Ol%C3%A1!%20Gostaria%20de%20anunciar%20no%20banner%20mobile%20do%20portal%20Sobre%20o%20Povo.";

export default function StickyMobileBanner({ ads }: StickyMobileBannerProps) {
  const [hidden, setHidden] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (sessionStorage.getItem("hideStickyMobileAd") === "true") {
      setHidden(true);
    }
  }, []);

  if (!mounted || hidden) return null;

  const ad = ads && ads.length > 0 ? ads[0] : null;
  const linkUrl = ad?.link || MOBILE_WHATSAPP_URL;

  function handleClose(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    sessionStorage.setItem("hideStickyMobileAd", "true");
    setHidden(true);
  }

  return (
    <div id="sticky-mobile-banner-wrapper">
      <div className="sticky-mobile-content">
        <button
          type="button"
          className="sticky-mobile-close-btn"
          id="btn-close-sticky-ad"
          aria-label="Fechar Anúncio"
          onClick={handleClose}
        >
          ✕
        </button>

        {ad ? (
          <a
            href={linkUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="sticky-mobile-ad-link"
          >
            {ad.type === "video" ? (
              <video
                className="sticky-mobile-ad-img"
                src={ad.url}
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <img
                className="sticky-mobile-ad-img"
                src={ad.url}
                alt={ad.title || "Anúncio Mobile"}
              />
            )}
            <span className="sticky-mobile-placeholder-btn">💬 Toque Aqui</span>
          </a>
        ) : (
          <a
            href={MOBILE_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="sticky-mobile-ad-link"
          >
            <div className="sticky-mobile-placeholder-text">
              📢 <strong>ANUNCIE AQUI NO MOBILE</strong>
              <br />
              Sua marca em destaque no celular dos leitores
            </div>
            <span className="sticky-mobile-placeholder-btn">
              💬 Fale Conosco
            </span>
          </a>
        )}
      </div>
    </div>
  );
}
