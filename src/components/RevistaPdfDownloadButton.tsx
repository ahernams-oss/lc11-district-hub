import { useHydrated } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { Download, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { getRevistaPdfDownload } from '@/lib/revista-pdf.functions';

export function RevistaPdfDownloadButton({ id }: { id: string }) {
  const hydrated = useHydrated();
  const download = useServerFn(getRevistaPdfDownload);
  const mutation = useMutation({ mutationFn: () => download({ data: { id } }), onSuccess: ({ url }) => { window.location.assign(url); } });
  return <div className="space-y-2">
    <Button type="button" disabled={!hydrated || mutation.isPending} onClick={() => mutation.mutate()}>{mutation.isPending ? <Loader2 className="animate-spin" /> : <Download />}{mutation.isPending ? 'Preparando PDF...' : 'Baixar PDF da revista'}</Button>
    {mutation.isError && <p role="alert" className="text-sm text-destructive">Não foi possível baixar o PDF. Tente novamente.</p>}
  </div>;
}
