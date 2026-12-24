import { useEffect, useState } from "react";
import { useActivePopup } from "@/lib/popups";
import { X } from "lucide-react";
import { BreakableText } from "@/components/BreakableText";

export function SitePopup() {
  const { data: popup } = useActivePopup();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!popup) return;
    const key = `popup-seen-${popup.id}-${popup.updated_at}`;
    if (typeof window !== "undefined" && sessionStorage.getItem(key)) return;
    setOpen(true);
    if (typeof window !== "undefined") sessionStorage.setItem(key, "1");
    if (popup.display_seconds > 0) {
      const t = setTimeout(() => setOpen(false), popup.display_seconds * 1000);
      return () => clearTimeout(t);
    }
  }, [popup]);

  if (!popup || !open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="relative w-full max-w-[560px] overflow-hidden rounded-xl bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setOpen(false)}
          className="absolute right-2 top-2 z-10 rounded-full bg-black/40 p-[8px] text-white hover:bg-black/60"
          aria-label="Fechar"
        >
          <X className="h-5 w-5" />
        </button>
        {popup.image_url && (
          <div className="flex w-full items-center justify-center bg-white p-4">
            <img
              src={popup.image_url}
              alt={popup.title}
              className="max-h-[360px] w-full object-contain"
            />
          </div>
        )}
        <div className="p-[25px]" style={{ textAlign: popup.text_align ?? "left" }}>
          <h2 className="font-display text-[25px] font-bold leading-snug"><BreakableText text={popup.title} /></h2>
          {popup.content && (
            <p className="mt-2 whitespace-pre-line text-[17px] text-muted-foreground">
              <BreakableText text={popup.content} />
            </p>
          )}
          {popup.link_url && (
            <a
              href={popup.link_url}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center justify-center rounded-md bg-primary px-5 py-[10px] text-[17px] font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <BreakableText text={popup.link_label || "Saiba mais"} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
