import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { midiasPublicationSection } from "./midias";
import type { SitePage } from "./site-pages";

export const getMidiasPublications = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ key: z.string().refine((key) => !!midiasPublicationSection(key)), offset: z.number().int().min(0) }).parse(input))
  .handler(async ({ data }) => {
    const section = midiasPublicationSection(data.key);
    if (!section) throw new Error("Submenu inválido");
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Conteúdo temporariamente indisponível");
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      } },
    });
    const { data: rows, error, count } = await client.from("site_pages")
      .select("id,title,slug,menu_key,menu_label,description,body,image_url,pdf_path,sort_order,published,parent_key", { count: "exact" })
      .eq("menu_key", "noticias").eq("parent_key", section.path).eq("published", true)
      .order("sort_order").order("id").range(data.offset, data.offset + 23);
    if (error) throw new Error("Não foi possível carregar as publicações");
    return { items: (rows ?? []) as SitePage[], total: count ?? 0 };
  });
