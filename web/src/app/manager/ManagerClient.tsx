"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  CATEGORIES,
  DEFAULT_LOGO_PATH,
  formatFriendlyDate,
  getCategoryColor,
  slugifyText,
} from "@/lib/categories";
import {
  getNewsStartDateIso,
  getSupabaseBrowserClient,
} from "@/lib/supabase-browser";
import type { AdSlotName, Noticia } from "@/lib/data";

interface RawAnuncio {
  id: string;
  title: string | null;
  slot: AdSlotName;
  type: "image" | "video" | null;
  image_url: string;
  link_url: string | null;
  resolution?: string | null;
  active: boolean;
  created_at?: string;
}

const SLOT_LABELS: Record<AdSlotName, string> = {
  megaTopo: "Mega Banner Topo (Autoajustável — ref. 970x250 / 728x90)",
  intermediario: "Full Banner Intermediário (Autoajustável — ref. 728x90)",
  quadradoLateral: "Banner Quadrado Lateral (Autoajustável — ref. 300x250 / 1:1)",
  arranhaceu: "Banner Arranha-céu Lateral (Autoajustável — ref. 300x600 / 9:16)",
  stickyMobile: "Banner Fixo Rodapé Mobile (Autoajustável — ref. 320x50 / 728x90)",
};

const SLOT_LIST: AdSlotName[] = [
  "megaTopo",
  "intermediario",
  "quadradoLateral",
  "arranhaceu",
  "stickyMobile",
];

const DEFAULT_PREVIEW_IMG = DEFAULT_LOGO_PATH;

export default function ManagerClient() {
  const supabase = getSupabaseBrowserClient();

  const [session, setSession] = useState<Session | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Dashboard tabs & Mock Date
  const [activeTab, setActiveTab] = useState<"news" | "ads">("news");
  const [mockDate, setMockDate] = useState("");

  // News form states
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [author, setAuthor] = useState("Miguel Martins");
  const [category, setCategory] = useState("Cidades");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [localPreviewBlobUrl, setLocalPreviewBlobUrl] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [hasCredits, setHasCredits] = useState(false);
  const [credits, setCredits] = useState("");
  const [featured, setFeatured] = useState(false);
  const [newsSubmitting, setNewsSubmitting] = useState(false);
  const [newsStatusText, setNewsStatusText] = useState("");
  const [newsAlert, setNewsAlert] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const editorRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const newsFileInputRef = useRef<HTMLInputElement | null>(null);

  // Ads form states
  const [anuncios, setAnuncios] = useState<RawAnuncio[]>([]);
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [adSlot, setAdSlot] = useState<AdSlotName>("megaTopo");
  const [adTitle, setAdTitle] = useState("");
  const [adLink, setAdLink] = useState("");
  const [adImageUrl, setAdImageUrl] = useState("");
  const [adImageFile, setAdImageFile] = useState<File | null>(null);
  const [adActive, setAdActive] = useState(true);
  const [adSubmitting, setAdSubmitting] = useState(false);
  const [adStatusText, setAdStatusText] = useState("");
  const [adAlert, setAdAlert] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const adFileInputRef = useRef<HTMLInputElement | null>(null);

  const triggerRevalidate = useCallback(
    async (slug?: string, cat?: string) => {
      try {
        const token = session?.access_token;
        if (!token) return;
        await fetch("/api/revalidate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ slug, category: cat }),
        });
      } catch {
        // Silencioso caso falhe
      }
    },
    [session]
  );

  const loadNoticias = useCallback(async () => {
    try {
      const startIso = getNewsStartDateIso();
      const { data, error } = await supabase
        .from("noticias")
        .select(
          "id, slug, title, summary, category, date, author, image, featured, credits"
        )
        .gte("date", startIso)
        .order("date", { ascending: false });

      if (error) throw error;
      setNoticias((data as Noticia[]) || []);
    } catch (err) {
      console.warn("Aviso ao carregar notícias no manager:", err);
    }
  }, [supabase]);

  const loadAnuncios = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("anuncios")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setAnuncios((data as RawAnuncio[]) || []);
    } catch (err) {
      console.warn("Aviso ao carregar anúncios no manager:", err);
    }
  }, [supabase]);

  useEffect(() => {
    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        setCheckingAuth(false);
      })
      .catch(() => {
        if (mounted) setCheckingAuth(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSess) => {
      if (mounted) setSession(newSess);
    });

    if (typeof window !== "undefined") {
      const savedMock = localStorage.getItem("adminMockDate") || "";
      setMockDate(savedMock);
      const savedAuthor = localStorage.getItem("git_author");
      if (savedAuthor) setAuthor(savedAuthor);
    }

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (session) {
      loadNoticias();
      loadAnuncios();
    }
  }, [session, loadNoticias, loadAnuncios]);

  // Barra flutuante do editor de texto rico
  useEffect(() => {
    if (!session) return;

    function handleSelectionChange() {
      const toolbar = toolbarRef.current;
      const editor = editorRef.current;
      if (!toolbar || !editor) return;

      const selection = window.getSelection();
      if (
        selection &&
        !selection.isCollapsed &&
        selection.toString().trim().length > 0 &&
        editor.contains(selection.anchorNode)
      ) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        toolbar.style.display = "flex";
        toolbar.style.top = `${rect.top + window.scrollY - toolbar.offsetHeight - 8}px`;
        toolbar.style.left = `${
          rect.left + window.scrollX + rect.width / 2 - toolbar.offsetWidth / 2
        }px`;
      } else {
        toolbar.style.display = "none";
      }
    }

    function hideToolbar() {
      if (toolbarRef.current) toolbarRef.current.style.display = "none";
    }

    document.addEventListener("selectionchange", handleSelectionChange);
    window.addEventListener("resize", hideToolbar);
    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
      window.removeEventListener("resize", hideToolbar);
    };
  }, [session]);

  function execFormat(command: string, arg?: string) {
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      setContentHtml(editorRef.current.innerHTML);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) throw error;
      setSession(data.session);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Verifique seus dados ou se o Supabase está ativo.";
      setLoginError(message);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    if (confirm("Tem certeza que deseja sair do painel administrativo?")) {
      await supabase.auth.signOut();
      setSession(null);
    }
  }

  function applyMockDate() {
    if (!mockDate) {
      alert("Por favor, selecione uma data primeiro.");
      return;
    }
    localStorage.setItem("adminMockDate", mockDate);
    alert(
      "Data de print aplicada com sucesso!\nA página será recarregada para visualizar o efeito."
    );
    window.location.reload();
  }

  function clearMockDate() {
    localStorage.removeItem("adminMockDate");
    setMockDate("");
    alert(
      "Data restaurada para o dia atual!\nA página será recarregada para visualizar o efeito."
    );
    window.location.reload();
  }

  function resetNewsForm() {
    setEditingId(null);
    setTitle("");
    setSummary("");
    setImageUrl("");
    setImageFile(null);
    setLocalPreviewBlobUrl("");
    if (newsFileInputRef.current) newsFileInputRef.current.value = "";
    setContentHtml("");
    if (editorRef.current) editorRef.current.innerHTML = "";
    setFeatured(false);
    setHasCredits(false);
    setCredits("");
  }

  async function handleNewsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNewsAlert(null);

    const rawHtml = (editorRef.current?.innerHTML || contentHtml).trim();
    if (!rawHtml || rawHtml === "<br>") {
      alert("Por favor, escreva o conteúdo do corpo da matéria.");
      return;
    }

    setNewsSubmitting(true);
    setNewsStatusText("Enviando dados...");

    const slug = slugifyText(title);
    const finalCredits = hasCredits && credits.trim() ? credits.trim() : null;

    try {
      let finalImg = imageUrl.trim();

      if (imageFile) {
        setNewsStatusText("Fazendo upload da imagem...");
        const ext = imageFile.name.split(".").pop() || "jpg";
        const uniqueFileName = `${slug}-${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("imagens-noticias")
          .upload(uniqueFileName, imageFile);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage
          .from("imagens-noticias")
          .getPublicUrl(uniqueFileName);
        finalImg = publicUrl;
      }

      if (!finalImg) {
        finalImg = DEFAULT_LOGO_PATH;
      }

      setNewsStatusText("Salvando no banco de dados...");

      if (featured) {
        await supabase
          .from("noticias")
          .update({ featured: false })
          .eq("featured", true);
      }

      if (editingId) {
        const { error: updateError } = await supabase
          .from("noticias")
          .update({
            slug,
            title: title.trim(),
            summary: summary.trim(),
            category,
            author: author.trim() || "Miguel Martins",
            image: finalImg,
            content: rawHtml,
            featured,
            credits: finalCredits,
          })
          .eq("id", editingId);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from("noticias").insert([
          {
            slug,
            title: title.trim(),
            summary: summary.trim(),
            category,
            author: author.trim() || "Miguel Martins",
            image: finalImg,
            content: rawHtml,
            featured,
            credits: finalCredits,
            date: new Date().toISOString(),
          },
        ]);

        if (insertError) throw insertError;
      }

      localStorage.setItem("git_author", author.trim() || "Miguel Martins");
      await triggerRevalidate(slug, category);

      setNewsAlert({
        type: "success",
        msg: `Matéria ${
          editingId ? "atualizada" : "publicada"
        } e disponível no portal instantaneamente!`,
      });

      resetNewsForm();
      await loadNoticias();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Falha de comunicação com o Supabase.";
      setNewsAlert({ type: "error", msg });
    } finally {
      setNewsSubmitting(false);
      setNewsStatusText("");
    }
  }

  async function handleEditNews(id: string) {
    try {
      const { data: noticia, error } = await supabase
        .from("noticias")
        .select("*")
        .eq("id", id)
        .single();
      if (error || !noticia) throw error;

      setEditingId(noticia.id);
      setAuthor(noticia.author || "Miguel Martins");
      setCategory(noticia.category || "Cidades");
      setTitle(noticia.title || "");
      setSummary(noticia.summary || "");
      setImageUrl(noticia.image || "");
      setImageFile(null);
      setLocalPreviewBlobUrl("");
      if (newsFileInputRef.current) newsFileInputRef.current.value = "";
      setContentHtml(noticia.content || "");
      if (editorRef.current) {
        editorRef.current.innerHTML = noticia.content || "";
      }
      setFeatured(Boolean(noticia.featured));
      if (noticia.credits) {
        setHasCredits(true);
        setCredits(noticia.credits);
      } else {
        setHasCredits(false);
        setCredits("");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      alert("Erro ao carregar dados da notícia.");
    }
  }

  async function handleDeleteNews(noticia: Noticia) {
    if (
      !confirm(
        `Tem certeza que deseja excluir permanentemente a notícia "${noticia.title}"?`
      )
    ) {
      return;
    }
    try {
      const { error } = await supabase
        .from("noticias")
        .delete()
        .eq("id", noticia.id);
      if (error) throw error;
      await triggerRevalidate(noticia.slug, noticia.category);
      await loadNoticias();
    } catch {
      alert("Erro ao excluir notícia.");
    }
  }

  function resetAdForm() {
    setEditingAdId(null);
    setAdTitle("");
    setAdLink("");
    setAdImageUrl("");
    setAdImageFile(null);
    if (adFileInputRef.current) adFileInputRef.current.value = "";
    setAdActive(true);
  }

  async function handleAdSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAdAlert(null);
    setAdSubmitting(true);
    setAdStatusText("Processando...");

    let resolution = "970x250";
    if (adSlot === "intermediario") resolution = "728x90";
    else if (adSlot === "quadradoLateral") resolution = "300x250";
    else if (adSlot === "arranhaceu") resolution = "300x600";
    else if (adSlot === "stickyMobile") resolution = "320x50";

    try {
      let finalMediaUrl = adImageUrl.trim();

      if (adImageFile) {
        setAdStatusText("Fazendo upload da arte do anúncio...");
        const ext = adImageFile.name.split(".").pop() || "png";
        const fileName = `ad_${adSlot}_${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("imagens-noticias")
          .upload(fileName, adImageFile, { upsert: true });

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("imagens-noticias").getPublicUrl(fileName);

        finalMediaUrl = publicUrl;
      }

      if (!finalMediaUrl) {
        alert(
          "Por favor, faça o upload de um arquivo de imagem/GIF/vídeo ou insira uma URL."
        );
        setAdSubmitting(false);
        setAdStatusText("");
        return;
      }

      const isVideoUrl = /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(
        finalMediaUrl
      );
      const isVideoFile = Boolean(
        adImageFile && adImageFile.type.startsWith("video/")
      );
      const mediaType: "image" | "video" =
        isVideoFile || isVideoUrl ? "video" : "image";

      setAdStatusText("Gravando no banco de dados...");

      if (editingAdId) {
        const { error: updateError } = await supabase
          .from("anuncios")
          .update({
            slot: adSlot,
            title: adTitle.trim(),
            image_url: finalMediaUrl,
            link_url: adLink.trim(),
            resolution,
            type: mediaType,
            active: adActive,
          })
          .eq("id", editingAdId);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from("anuncios").insert([
          {
            slot: adSlot,
            title: adTitle.trim(),
            image_url: finalMediaUrl,
            link_url: adLink.trim(),
            resolution,
            type: mediaType,
            active: adActive,
          },
        ]);
        if (insertError) throw insertError;
      }

      await triggerRevalidate();
      setAdAlert({
        type: "success",
        msg: `Anúncio ${
          editingAdId ? "atualizado" : "cadastrado"
        } com sucesso!`,
      });

      resetAdForm();
      await loadAnuncios();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Falha de conexão com o Supabase.";
      setAdAlert({ type: "error", msg });
    } finally {
      setAdSubmitting(false);
      setAdStatusText("");
    }
  }

  async function handleToggleAdActive(ad: RawAnuncio) {
    try {
      const { error } = await supabase
        .from("anuncios")
        .update({ active: !ad.active })
        .eq("id", ad.id);
      if (error) throw error;
      await triggerRevalidate();
      await loadAnuncios();
    } catch {
      alert("Erro ao alterar status do anúncio.");
    }
  }

  async function handleDeleteAd(ad: RawAnuncio) {
    if (
      !confirm(`Tem certeza que deseja excluir o anúncio "${ad.title || ""}"?`)
    ) {
      return;
    }
    try {
      const { error } = await supabase
        .from("anuncios")
        .delete()
        .eq("id", ad.id);
      if (error) throw error;
      await triggerRevalidate();
      await loadAnuncios();
    } catch {
      alert("Erro ao excluir anúncio.");
    }
  }

  function handleEditAd(ad: RawAnuncio) {
    setEditingAdId(ad.id);
    setAdSlot(ad.slot);
    setAdTitle(ad.title || "");
    setAdLink(ad.link_url || "");
    setAdImageUrl(ad.image_url || "");
    setAdImageFile(null);
    if (adFileInputRef.current) adFileInputRef.current.value = "";
    setAdActive(Boolean(ad.active));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (checkingAuth) {
    return (
      <div className="error-state" style={{ margin: "3rem auto" }}>
        <p className="error-message">Verificando sessão administrativa...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div
        className="admin-panel-container"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "50vh",
        }}
      >
        <div
          className="admin-form-card"
          style={{ width: "100%", maxWidth: "450px" }}
        >
          <h1
            className="admin-form-title"
            style={{ textAlign: "center", marginBottom: "2rem" }}
          >
            Acesso Administrativo
          </h1>

          {loginError && (
            <div className="alert alert-error" style={{ marginBottom: "1rem" }}>
              ❌ Erro ao autenticar: {loginError}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email
              </label>
              <input
                type="email"
                className="form-control"
                id="login-email"
                required
                placeholder="seu-email@dominio.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Senha
              </label>
              <input
                type="password"
                className="form-control"
                id="login-password"
                required
                placeholder="Digite sua senha"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn-publish"
              disabled={loginLoading}
              style={{ width: "100%", marginTop: "1rem" }}
            >
              {loginLoading ? "Autenticando..." : "Fazer Login"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const previewImgSrc =
    localPreviewBlobUrl || imageUrl.trim() || DEFAULT_PREVIEW_IMG;

  return (
    <div>
      {/* Menu Flutuante de Formatação de Texto Rico */}
      <div className="floating-toolbar" ref={toolbarRef}>
        <button
          type="button"
          title="Negrito"
          onMouseDown={(e) => {
            e.preventDefault();
            execFormat("bold");
          }}
        >
          <b>B</b>
        </button>
        <button
          type="button"
          title="Itálico"
          onMouseDown={(e) => {
            e.preventDefault();
            execFormat("italic");
          }}
        >
          <i>I</i>
        </button>
        <button
          type="button"
          title="Sublinhado"
          onMouseDown={(e) => {
            e.preventDefault();
            execFormat("underline");
          }}
        >
          <u>U</u>
        </button>
        <div className="divider" />
        <button
          type="button"
          title="Subtítulo"
          onMouseDown={(e) => {
            e.preventDefault();
            execFormat("formatBlock", "<h3>");
          }}
        >
          H3
        </button>
        <button
          type="button"
          title="Lista Comum"
          onMouseDown={(e) => {
            e.preventDefault();
            execFormat("insertUnorderedList");
          }}
        >
          • Lista
        </button>
        <div className="divider" />
        <button
          type="button"
          title="Inserir Link"
          onMouseDown={(e) => {
            e.preventDefault();
            const url = prompt("Digite a URL do link (ex: https://...):");
            if (url) execFormat("createLink", url);
          }}
        >
          🔗 Link
        </button>
      </div>

      {/* Navegação por Abas + Controle Data (Print) + Logout */}
      <div className="admin-tabs-nav" style={{ flexWrap: "wrap", gap: "0.75rem" }}>
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === "news" ? "active" : ""}`}
          onClick={() => setActiveTab("news")}
        >
          📰 Gerenciar Notícias
        </button>
        <button
          type="button"
          className={`admin-tab-btn ${activeTab === "ads" ? "active" : ""}`}
          onClick={() => setActiveTab("ads")}
        >
          📢 Gerenciar Anúncios e Banners
        </button>

        {/* Controle de Data para Prints (Mock Date) */}
        <div
          className="mock-date-container"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            marginLeft: "auto",
            background: "var(--color-bg-card)",
            padding: "0.25rem 0.75rem",
            borderRadius: "4px",
            border: "1px solid var(--color-border)",
          }}
        >
          <label
            htmlFor="admin-mock-date"
            style={{
              fontSize: "0.85rem",
              fontWeight: "bold",
              color: "var(--color-text-main)",
            }}
          >
            Data (Print):
          </label>
          <input
            type="date"
            id="admin-mock-date"
            className="form-control"
            style={{
              padding: "0.25rem",
              fontSize: "0.85rem",
              width: "auto",
              height: "auto",
            }}
            value={mockDate}
            onChange={(e) => setMockDate(e.target.value)}
          />
          <button
            type="button"
            onClick={applyMockDate}
            style={{
              background: "var(--color-accent-orange)",
              color: "#fff",
              border: "none",
              padding: "0.25rem 0.75rem",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "0.85rem",
              fontWeight: "bold",
            }}
          >
            Aplicar
          </button>
          <button
            type="button"
            onClick={clearMockDate}
            style={{
              background: "transparent",
              color: "var(--color-text-light)",
              border: "1px solid var(--color-border)",
              padding: "0.25rem 0.5rem",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "0.85rem",
            }}
            title="Restaurar Hoje"
          >
            Limpar
          </button>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          style={{
            backgroundColor: "transparent",
            border: "1px solid var(--color-border)",
            color: "var(--color-text-light)",
            padding: "0.5rem 1rem",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Sair (Logout)
        </button>
      </div>

      {/* ABA 1: NOTÍCIAS */}
      {activeTab === "news" && (
        <div className="admin-panel-container">
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            <div className="tutorial-card">
              <div className="tutorial-title">
                📖 Como Publicar Matérias no Painel Otimizado para SEO
              </div>
              <ol className="tutorial-list">
                <li>
                  Preencha Autor, Editoria, Título (claro e direto para o Google)
                  e Linha Fina (Resumo).
                </li>
                <li>
                  No campo <strong>Corpo da Matéria</strong>, selecione palavras
                  ou frases para abrir a barra flutuante de formatação.
                </li>
                <li>
                  Ao clicar em Publicar, a matéria ganha URL limpa instantânea (
                  <code>/noticia/slug-da-materia</code>) e entra automaticamente
                  no Sitemap do Google News!
                </li>
              </ol>
            </div>

            <div className="admin-form-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "2rem",
                  borderBottom: "1px solid var(--color-border)",
                  paddingBottom: "1rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.25rem",
                    alignItems: "flex-start",
                  }}
                >
                  <h1 className="admin-form-title" style={{ margin: 0 }}>
                    {editingId
                      ? "Editando Matéria"
                      : "Painel de Publicação de Notícias"}
                  </h1>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetNewsForm}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--color-accent-orange)",
                        cursor: "pointer",
                        fontSize: "0.85rem",
                        fontWeight: "bold",
                        padding: 0,
                        textDecoration: "underline",
                      }}
                    >
                      ← Cancelar Edição (Voltar ao Cadastro)
                    </button>
                  )}
                </div>
              </div>

              {newsAlert && (
                <div
                  className={`alert ${
                    newsAlert.type === "success"
                      ? "alert-success"
                      : "alert-error"
                  }`}
                  style={{ marginBottom: "1.25rem" }}
                >
                  {newsAlert.type === "success" ? "✅ " : "❌ "}
                  {newsAlert.msg}
                </div>
              )}

              <form onSubmit={handleNewsSubmit}>
                <div className="form-group row-flex">
                  <div>
                    <label className="form-label" htmlFor="m-author">
                      Autor / Repórter
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="m-author"
                      required
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="m-category">
                      Editoria / Categoria
                    </label>
                    <select
                      className="form-control"
                      id="m-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.slug} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="m-title">
                    Título da Notícia
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="m-title"
                    required
                    placeholder="Digite um título impactante"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="m-summary">
                    Linha Fina (Resumo para Google e Redes Sociais)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="m-summary"
                    required
                    placeholder="Um breve resumo de 1 a 2 frases"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="m-image-file">
                    Foto de Capa (Upload Direto — Recomendado 1200px+ para Google
                    Discover)
                  </label>
                  <input
                    ref={newsFileInputRef}
                    type="file"
                    className="form-control"
                    id="m-image-file"
                    accept="image/*"
                    style={{ padding: "0.5rem" }}
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setImageFile(f);
                      if (f) {
                        setLocalPreviewBlobUrl(URL.createObjectURL(f));
                      } else {
                        setLocalPreviewBlobUrl("");
                      }
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="m-image-url">
                    Ou URL da Imagem Externa (Opcional)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="m-image-url"
                    placeholder="Ex: https://..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ position: "relative" }}>
                  <label className="form-label">
                    Corpo da Matéria (Selecione palavras para formatar)
                  </label>
                  <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    className="rich-text-editor"
                    onInput={(e) =>
                      setContentHtml((e.target as HTMLDivElement).innerHTML)
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Deseja exibir área de créditos no rodapé da matéria?
                  </label>
                  <div className="credits-toggle-container">
                    <button
                      type="button"
                      className={`btn-toggle-option ${
                        !hasCredits ? "active" : ""
                      }`}
                      onClick={() => {
                        setHasCredits(false);
                        setCredits("");
                      }}
                    >
                      Não
                    </button>
                    <button
                      type="button"
                      className={`btn-toggle-option ${
                        hasCredits ? "active" : ""
                      }`}
                      onClick={() => setHasCredits(true)}
                    >
                      Sim
                    </button>
                  </div>
                </div>

                {hasCredits && (
                  <div className="form-group">
                    <label className="form-label" htmlFor="m-credits">
                      Ficha Técnica e Créditos
                    </label>
                    <textarea
                      className="form-control"
                      id="m-credits"
                      style={{ minHeight: "100px" }}
                      placeholder="Ex: Informações oficiais da Prefeitura de Cuiabá..."
                      value={credits}
                      onChange={(e) => setCredits(e.target.value)}
                    />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-checkbox-label">
                    <input
                      type="checkbox"
                      className="form-checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                    />
                    Destacar como Notícia Principal no topo da Home
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn-publish"
                  disabled={newsSubmitting}
                >
                  {newsSubmitting
                    ? newsStatusText || "Processando..."
                    : editingId
                    ? "Salvar Alterações"
                    : "Publicar Matéria no Portal"}
                </button>
              </form>
            </div>

            <div className="admin-form-card">
              <h2
                className="admin-form-title"
                style={{ fontSize: "1.5rem", marginBottom: "1.5rem" }}
              >
                Gerenciar Matérias Ativas no Portal
              </h2>
              {noticias.length === 0 ? (
                <p style={{ color: "var(--color-text-light)" }}>
                  Nenhuma notícia publicada a partir da data inicial configurada.
                </p>
              ) : (
                <ul
                  className="admin-articles-list"
                  style={{ listStyle: "none", padding: 0, margin: 0 }}
                >
                  {noticias.map((n) => (
                    <li
                      key={n.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0.75rem 0",
                        borderBottom: "1px solid var(--color-border)",
                        gap: "1rem",
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong
                          style={{
                            display: "block",
                            fontFamily: "var(--font-headings)",
                            fontSize: "0.95rem",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {n.title}
                        </strong>
                        <span
                          style={{
                            fontSize: "0.8rem",
                            color: "var(--color-text-light)",
                          }}
                        >
                          {n.category} &bull; {formatFriendlyDate(n.date)}
                        </span>
                      </div>
                      <div
                        style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}
                      >
                        <button
                          type="button"
                          onClick={() => handleEditNews(n.id)}
                          style={{
                            backgroundColor: "var(--color-accent-orange)",
                            color: "white",
                            border: "none",
                            padding: "0.4rem 0.8rem",
                            borderRadius: "4px",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                            fontWeight: "bold",
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteNews(n)}
                          style={{
                            backgroundColor: "#e74c3c",
                            color: "white",
                            border: "none",
                            padding: "0.4rem 0.8rem",
                            borderRadius: "4px",
                            fontSize: "0.8rem",
                            cursor: "pointer",
                            fontWeight: "bold",
                          }}
                        >
                          Excluir
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Coluna Direita: Preview */}
          <div className="admin-preview-column">
            <h3 className="admin-preview-title">
              Visualização em Tempo Real (Desktop)
            </h3>
            <div className="admin-preview-frame">
              <article
                className="article-page"
                style={{
                  boxShadow: "none",
                  border: "none",
                  padding: "1.5rem",
                  borderRadius: 0,
                  minHeight: "100%",
                }}
              >
                <header className="article-header">
                  <span
                    className="category-badge"
                    style={{ backgroundColor: getCategoryColor(category) }}
                  >
                    {category}
                  </span>
                  <h2
                    className="article-title"
                    style={{ fontSize: "2rem", margin: "0.5rem 0" }}
                  >
                    {title || "Título da Matéria"}
                  </h2>
                  <p className="article-subtitle">
                    {summary ||
                      "Resumo da notícia que você está redigindo aparecerá aqui."}
                  </p>
                  <div className="article-meta" style={{ fontSize: "0.85rem" }}>
                    <span className="meta-author">
                      Por <strong>{author || "Redação"}</strong>
                    </span>
                    <span>&bull;</span>
                    <span className="meta-date">Publicado Hoje</span>
                  </div>
                </header>

                <img
                  className="article-hero-img"
                  src={previewImgSrc}
                  alt="Preview de Capa"
                  style={{ marginBottom: "1.5rem" }}
                />

                <div
                  className="article-body"
                  dangerouslySetInnerHTML={{
                    __html:
                      contentHtml && contentHtml !== "<br>"
                        ? contentHtml
                        : "<p>O corpo da notícia redigido no editor aparecerá formatado aqui em tempo real.</p>",
                  }}
                />

                {hasCredits && credits.trim() && (
                  <footer
                    className="article-credits-box"
                    style={{ marginTop: "2rem" }}
                  >
                    <div className="article-credits-title">
                      Envolvidos e Ficha Técnica
                    </div>
                    <p style={{ whiteSpace: "pre-line" }}>{credits.trim()}</p>
                  </footer>
                )}
              </article>
            </div>
          </div>
        </div>
      )}

      {/* ABA 2: ANÚNCIOS */}
      {activeTab === "ads" && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "2rem",
            maxWidth: "900px",
            margin: "0 auto",
          }}
        >
          <div className="admin-form-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "2rem",
                borderBottom: "1px solid var(--color-border)",
                paddingBottom: "1rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                  alignItems: "flex-start",
                }}
              >
                <h1 className="admin-form-title" style={{ margin: 0 }}>
                  {editingAdId
                    ? "Editando Anúncio"
                    : "Alocação e Cadastro de Anúncio"}
                </h1>
                {editingAdId && (
                  <button
                    type="button"
                    onClick={resetAdForm}
                    style={{
                      background: "none",
                      border: "none",
                      color: "var(--color-accent-orange)",
                      cursor: "pointer",
                      fontSize: "0.85rem",
                      fontWeight: "bold",
                      padding: 0,
                      textDecoration: "underline",
                    }}
                  >
                    ← Cancelar Edição (Voltar ao Cadastro)
                  </button>
                )}
              </div>
            </div>

            {adAlert && (
              <div
                className={`alert ${
                  adAlert.type === "success" ? "alert-success" : "alert-error"
                }`}
                style={{ marginBottom: "1.25rem" }}
              >
                {adAlert.type === "success" ? "✅ " : "❌ "}
                {adAlert.msg}
              </div>
            )}

            <form onSubmit={handleAdSubmit}>
              <div className="form-group row-flex">
                <div>
                  <label className="form-label" htmlFor="ad-slot">
                    Espaço Publicitário (Slot)
                  </label>
                  <select
                    className="form-control"
                    id="ad-slot"
                    required
                    value={adSlot}
                    onChange={(e) => setAdSlot(e.target.value as AdSlotName)}
                  >
                    {SLOT_LIST.map((s) => (
                      <option key={s} value={s}>
                        {SLOT_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="ad-title">
                    Nome do Anunciante / Cliente
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="ad-title"
                    required
                    placeholder="Ex: Loja Parceira"
                    value={adTitle}
                    onChange={(e) => setAdTitle(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ad-link">
                  Link de Destino ao Clicar (WhatsApp ou Site)
                </label>
                <input
                  type="url"
                  className="form-control"
                  id="ad-link"
                  required
                  placeholder="Ex: https://wa.me/5565993044444"
                  value={adLink}
                  onChange={(e) => setAdLink(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ad-image-file">
                  Arte do Anúncio (Upload Direto: JPG, PNG, GIF Animado, MP4)
                </label>
                <input
                  ref={adFileInputRef}
                  type="file"
                  className="form-control"
                  id="ad-image-file"
                  accept="image/*,video/*,.gif"
                  style={{ padding: "0.5rem" }}
                  onChange={(e) =>
                    setAdImageFile(e.target.files?.[0] || null)
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="ad-image-url">
                  Ou URL Externa da Imagem/GIF/Vídeo (Opcional)
                </label>
                <input
                  type="text"
                  className="form-control"
                  id="ad-image-url"
                  placeholder="Ex: https://.../animacao.gif"
                  value={adImageUrl}
                  onChange={(e) => setAdImageUrl(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-checkbox-label">
                  <input
                    type="checkbox"
                    className="form-checkbox"
                    checked={adActive}
                    onChange={(e) => setAdActive(e.target.checked)}
                  />
                  Anúncio Ativo no Portal (múltiplos ativos no mesmo espaço
                  formam carrossel automático)
                </label>
              </div>

              <button
                type="submit"
                className="btn-publish"
                disabled={adSubmitting}
              >
                {adSubmitting
                  ? adStatusText || "Processando..."
                  : editingAdId
                  ? "Salvar Alterações do Anúncio"
                  : "Salvar Anúncio"}
              </button>
            </form>
          </div>

          <div className="admin-form-card">
            <h2
              className="admin-form-title"
              style={{ fontSize: "1.5rem", marginBottom: "1.5rem" }}
            >
              Banners e Anúncios Cadastrados
            </h2>

            {SLOT_LIST.map((slotKey) => {
              const slotAds = anuncios.filter((a) => a.slot === slotKey);
              const activeCount = slotAds.filter((a) => a.active).length;

              return (
                <div className="ad-slot-section" key={slotKey}>
                  <div className="ad-slot-header">
                    <h3 className="ad-slot-title">
                      📌 {SLOT_LABELS[slotKey]}{" "}
                      {activeCount === 0 ? (
                        <span
                          style={{
                            color: "var(--color-text-light)",
                            fontSize: "0.8rem",
                          }}
                        >
                          (0 ativos - Exibindo Anuncie Aqui)
                        </span>
                      ) : activeCount === 1 ? (
                        <span
                          style={{
                            color: "#27ae60",
                            fontSize: "0.8rem",
                            fontWeight: "bold",
                          }}
                        >
                          (1 ativo - Banner Fixo)
                        </span>
                      ) : (
                        <span
                          style={{
                            color: "var(--color-accent-orange)",
                            fontSize: "0.8rem",
                            fontWeight: "bold",
                          }}
                        >
                          ({activeCount} ativos - 🔥 Carrossel Automático
                          Ativado)
                        </span>
                      )}
                    </h3>
                  </div>

                  {slotAds.length === 0 ? (
                    <p
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--color-text-light)",
                        margin: 0,
                      }}
                    >
                      Nenhum anúncio cadastrado para este espaço.
                    </p>
                  ) : (
                    <div>
                      {slotAds.map((ad) => (
                        <div className="ad-item-card" key={ad.id}>
                          <img
                            src={ad.image_url}
                            alt={ad.title || "Anúncio"}
                            className="ad-item-thumb"
                          />
                          <div className="ad-item-info">
                            <div className="ad-item-title">
                              {ad.title || "Sem título"}
                            </div>
                            <div className="ad-item-link">🔗 {ad.link_url}</div>
                          </div>
                          <div>
                            <span
                              className={
                                ad.active
                                  ? "ad-badge-active"
                                  : "ad-badge-inactive"
                              }
                            >
                              {ad.active ? "Ativo" : "Inativo"}
                            </span>
                          </div>
                          <div style={{ display: "flex", gap: "0.4rem" }}>
                            <button
                              type="button"
                              onClick={() => handleToggleAdActive(ad)}
                              style={{
                                background: ad.active ? "#e67e22" : "#27ae60",
                                color: "white",
                                border: "none",
                                padding: "0.35rem 0.65rem",
                                borderRadius: "4px",
                                fontSize: "0.75rem",
                                cursor: "pointer",
                                fontWeight: "bold",
                              }}
                            >
                              {ad.active ? "Desativar" : "Ativar"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEditAd(ad)}
                              style={{
                                background: "var(--color-accent-orange)",
                                color: "white",
                                border: "none",
                                padding: "0.35rem 0.65rem",
                                borderRadius: "4px",
                                fontSize: "0.75rem",
                                cursor: "pointer",
                                fontWeight: "bold",
                              }}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAd(ad)}
                              style={{
                                background: "#e74c3c",
                                color: "white",
                                border: "none",
                                padding: "0.35rem 0.65rem",
                                borderRadius: "4px",
                                fontSize: "0.75rem",
                                cursor: "pointer",
                                fontWeight: "bold",
                              }}
                            >
                              Excluir
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
