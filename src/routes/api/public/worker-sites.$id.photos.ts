import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { PHOTO_BASE64_MAX, uploadSitePhoto } from "@/lib/phonePhotos.server";
import { iso, requireOperaio } from "@/lib/phoneRole.server";

const Phase = z.enum(["prima", "durante", "dopo"]);
const Photo = z.object({ id: z.uuid(), url: z.string(), phase: Phase.nullable(), createdAt: z.iso.datetime({ offset: true }) });

// La scheda web dell'operaio scriveva la fase in inglese nella descrizione: si leggono entrambe.
const LEGACY: Record<string, z.infer<typeof Phase>> = { pre: "prima", during: "durante", post: "dopo" };
const LEGACY_OUT = { prima: "pre", durante: "during", dopo: "post" } as const;
type MediaRow = { id: string; file_url: string; photo_phase: string | null; description: string | null; created_at: string };
const toPhoto = (m: MediaRow) => {
  const parsed = Phase.safeParse(m.photo_phase);
  return { id: m.id, url: m.file_url, phase: parsed.success ? parsed.data : (LEGACY[m.description || ""] ?? null), createdAt: iso(m.created_at) };
};

// Foto del cantiere: prima, durante e a fine lavori.
export const Route = createFileRoute("/api/public/worker-sites/$id/photos")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listSitePhotos",
        input: z.object({ id: z.uuid() }),
        output: z.object({ photos: z.array(Photo) }),
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const { data, error } = await supabase
            .from("site_media")
            .select("id, file_url, photo_phase, description, created_at, file_type")
            .eq("site_id", input.id)
            .is("archived_at", null)
            .like("file_type", "image%")
            .order("created_at", { ascending: false })
            .order("id")
            .limit(120);
          if (error) throw error;
          return { photos: (data || []).map(toPhoto) };
        },
      }),
      apiPost({
        name: "addSitePhoto",
        input: z.object({ id: z.uuid(), phase: Phase, imageBase64: z.string().min(100).max(PHOTO_BASE64_MAX) }),
        output: Photo,
        handler: async ({ input, supabase, userId }) => {
          await requireOperaio(supabase, userId);
          const file = await uploadSitePhoto(supabase, input.id, input.phase, input.imageBase64);
          const { data, error } = await supabase
            .from("site_media")
            .insert({ site_id: input.id, file_url: file.url, file_name: file.name, file_type: "image/jpeg", file_size: file.size, photo_phase: input.phase, description: LEGACY_OUT[input.phase] })
            .select("id, file_url, photo_phase, description, created_at")
            .single();
          if (error) throw error;
          return toPhoto(data);
        },
      }),
    ),
  },
});
