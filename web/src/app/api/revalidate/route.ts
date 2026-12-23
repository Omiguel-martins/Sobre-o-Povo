import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { getCategorySlugByName } from "@/lib/categories";
import { MT_CITY_HUBS } from "@/lib/cities";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://wnvpkbddmhnznybvmqam.supabase.co";

const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndudnBrYmRkbWhuem55YnZtcWFtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIzMjEzODgsImV4cCI6MjA5Nzg5NzM4OH0.q1OllfKvmIhjoCNTCGPKQB_5opZIVgJc0L5_8BZj7Ew";

async function isAuthorized(req: NextRequest): Promise<boolean> {
  const secret = process.env.REVALIDATE_SECRET;
  const headerSecret = req.headers.get("x-revalidate-secret");
  if (secret && headerSecret && headerSecret === secret) {
    return true;
  }

  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (token) {
      try {
        const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        const { data, error } = await supabase.auth.getUser(token);
        if (!error && data?.user) {
          return true;
        }
      } catch {
        return false;
      }
    }
  }

  return false;
}

export async function POST(req: NextRequest) {
  const allowed = await isAuthorized(req);
  if (!allowed) {
    return NextResponse.json(
      { ok: false, error: "Não autorizado" },
      { status: 401 }
    );
  }

  let body: { slug?: string; category?: string } = {};
  try {
    body = await req.json();
  } catch {
    // Body opcional
  }

  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
  revalidatePath("/news-sitemap.xml");
  revalidatePath("/rss.xml");
  revalidatePath("/autor/miguel-martins");
  for (const city of MT_CITY_HUBS) {
    revalidatePath(`/cidade/${city.slug}`);
  }

  if (body.category) {
    const catSlug = getCategorySlugByName(body.category);
    revalidatePath(`/categoria/${catSlug}`);
    revalidatePath(`/categoria/${catSlug}/rss.xml`);
  }

  if (body.slug) {
    revalidatePath(`/noticia/${body.slug}`);
  }

  return NextResponse.json({
    ok: true,
    revalidatedAt: new Date().toISOString(),
  });
}
