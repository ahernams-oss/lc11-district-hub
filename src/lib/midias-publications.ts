import { infiniteQueryOptions } from "@tanstack/react-query";
import { getMidiasPublications } from "./midias-publications.functions";
import type { MidiasContentKey } from "./midias";

export function midiasPublicationsOptions(key: MidiasContentKey) {
  return infiniteQueryOptions({
    queryKey: ["site-pages", "midias", key],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => getMidiasPublications({ data: { key, offset: pageParam } }),
    getNextPageParam: (lastPage, _pages, offset) => lastPage.items.length && offset + lastPage.items.length < lastPage.total ? offset + lastPage.items.length : undefined,
    staleTime: 30_000,
  });
}
