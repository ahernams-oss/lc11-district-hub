import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { DialogOverlay, DialogPortal } from "@/components/ui/dialog";

/** Removes the CMS markers (line break and bold) so the name reads cleanly in labels. */
export function plainPhotoName(name: string): string {
  return name.replace(/\s*\/\/\s*/g, " ").replace(/\*\*/g, "").trim();
}

export function EnlargeablePhoto({
  src,
  name,
  className,
  buttonClassName = "shrink-0 rounded-full hover:scale-105",
}: {
  src: string;
  name: string;
  className?: string;
  /** Shape and hover of the clickable area; defaults to the round portrait used in lists. */
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const label = plainPhotoName(name);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Ampliar foto de ${label}`}
        title="Clique para ampliar a foto"
        className={`cursor-zoom-in transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${buttonClassName}`}
      >
        <img src={src} alt={label} className={className} />
      </button>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
        >
          <DialogPrimitive.Title className="sr-only">Foto de {label}</DialogPrimitive.Title>
          <img
            src={src}
            alt={`Foto ampliada de ${label}`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-full max-w-full rounded-lg object-contain shadow-elegant"
          />
          <DialogPrimitive.Close
            aria-label="Fechar foto"
            className="absolute right-4 top-4 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-background text-foreground shadow-card hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <X className="h-5 w-5" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPortal>
    </DialogPrimitive.Root>
  );
}
