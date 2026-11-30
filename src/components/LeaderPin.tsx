export function LeaderPin({ url, name }: { url: string | null | undefined; name: string }) {
  if (!url?.trim()) return null;

  return (
    <aside aria-label={`PIN de ${name}`} className="mx-auto w-full max-w-[280px] self-start">
      <img
        src={url}
        alt={`PIN de ${name}`}
        className="aspect-[4/5] w-full object-contain object-top"
      />
    </aside>
  );
}