"use client";

import React, { useEffect, useRef, useState } from "react";
import { AdItem, AdSlotName } from "@/lib/data";
import { COMMERCIAL_WHATSAPP_URL } from "@/lib/categories";

interface AdSpaceProps {
  slot: Exclude<AdSlotName, "stickyMobile">;
  ads: AdItem[];
}

const CONTAINER_CLASSES: Record<Exclude<AdSlotName, "stickyMobile">, string> = {
  megaTopo: "ad-mega-banner-topo",
  intermediario: "ad-full-banner-intermediario",
  quadradoLateral: "ad-banner-square",
  arranhaceu: "ad-banner-skyscraper",
};

const PLACEHOLDER_DESC: Record<Exclude<AdSlotName, "stickyMobile">, string> = {
  megaTopo:
    "Coloque sua marca em evidência no topo do portal de Mato Grosso.",
  intermediario:
    "Espaço publicitário de alta visibilidade no meio das notícias de Mato Grosso.",
  quadradoLateral:
    "Banner Lateral Quadrado (300x250) - Destaque para seu negócio.",
  arranhaceu:
    "Destaque sua empresa na lateral do portal durante a leitura. Banner Arranha-céu (300x600).",
};

export default function AdSpace({ slot, ads }: AdSpaceProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const slideRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const containerClass = CONTAINER_CLASSES[slot];

  useEffect(() => {
    if (ads.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % ads.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [ads.length, paused]);

  useEffect(() => {
    if (ads.length <= 1) return;
    const activeSlide = slideRefs.current[currentIdx];
    if (activeSlide) {
      const video = activeSlide.querySelector("video");
      if (video) {
        video.currentTime = 0;
        video.play().catch(() => {});
      }
    }
  }, [currentIdx, ads.length]);

  // 1. Placeholder quando não há anúncios ativos
  if (!ads || ads.length === 0) {
    return (
      <div className={`ad-space-box ${containerClass}`}>
        <h3 className="ad-title">ANUNCIE AQUI</h3>
        <p className="ad-desc">{PLACEHOLDER_DESC[slot]}</p>
        <a
          href={COMMERCIAL_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ad-cta"
        >
          <span className="icon">💬</span> Toque no botão abaixo e converse
          conosco
        </a>
      </div>
    );
  }

  // 2. Exibição direta de 1 único anúncio ativo (preserva GIFs intactos sem recarregar src)
  if (ads.length === 1) {
    const ad = ads[0];
    const linkUrl = ad.link || COMMERCIAL_WHATSAPP_URL;
    return (
      <a
        href={linkUrl}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className={`ad-space-box ${containerClass} ad-space-active-media`}
        style={{ display: "block" }}
      >
        {ad.type === "video" ? (
          <video
            className="ad-media-video"
            src={ad.url}
            autoPlay
            loop
            muted
            playsInline
          />
        ) : (
          <img
            className="ad-media-image"
            src={ad.url}
            alt={ad.title || "Publicidade"}
          />
        )}
        <div className="ad-media-overlay">
          <div className="ad-media-overlay-content">
            <span className="icon">💬</span> Toque para saber mais
          </div>
        </div>
      </a>
    );
  }

  // 3. Carrossel rotativo para 2+ anúncios ativos (alterna classes sem alterar img.src)
  return (
    <div
      className={`ad-space-box ${containerClass} ad-space-active-media`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="ad-carousel-wrapper">
        {ads.map((ad, idx) => (
          <a
            key={ad.id}
            ref={(el) => {
              slideRefs.current[idx] = el;
            }}
            href={ad.link || COMMERCIAL_WHATSAPP_URL}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className={`ad-carousel-slide ${idx === currentIdx ? "active" : ""}`}
          >
            {ad.type === "video" ? (
              <video
                className="ad-media-video"
                src={ad.url}
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <img
                className="ad-media-image"
                src={ad.url}
                alt={ad.title || "Publicidade"}
              />
            )}
            <div className="ad-media-overlay">
              <div className="ad-media-overlay-content">
                <span className="icon">💬</span> Toque para saber mais (
                {idx + 1}/{ads.length})
              </div>
            </div>
          </a>
        ))}

        <div className="ad-carousel-dots">
          {ads.map((ad, idx) => (
            <button
              key={ad.id}
              type="button"
              className={`ad-carousel-dot ${idx === currentIdx ? "active" : ""}`}
              aria-label={`Ir para banner ${idx + 1}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCurrentIdx(idx);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
