import { createFileRoute } from "@tanstack/react-router";

// Serve as fotos dos Grandes Leões gravadas no disco do servidor próprio
// (ver uploadGrandeLeaoPhotoToDrive em src/lib/drive-upload.functions.ts).
const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};
// Mesmo formato gerado no upload: <timestamp>-<uuid>.<ext>; barra e ".." nunca passam.
const NAME = /^\d+-[0-9a-f-]{36}\.(jpg|png|webp|gif)$/;

export const Route = createFileRoute("/api/public/uploads/grandes-leoes/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const file = params.file;
        const match = NAME.exec(file);
        if (!match || !match[1]) return new Response("Not found", { status: 404 });
        const { readFile } = await import("node:fs/promises");
        const path = await import("node:path");
        const dir = process.env["GRANDES_LEOES_UPLOAD_DIR"] || path.resolve("uploads/grandes-leoes");
        try {
          const bytes = await readFile(path.join(dir, file));
          return new Response(new Uint8Array(bytes), {
            headers: {
              "Content-Type": TYPES[match[1]] ?? "application/octet-stream",
              "Cache-Control": "public, max-age=31536000, immutable",
              "X-Content-Type-Options": "nosniff",
            },
          });
        } catch {
          return new Response("Not found", { status: 404 });
        }
      },
    },
  },
});
