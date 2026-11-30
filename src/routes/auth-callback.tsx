import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { takeAuthNext } from "@/lib/auth-redirect";

export const Route = createFileRoute("/auth-callback")({
  head: () => ({
    meta: [
      { title: "Finalizando acesso — Distrito LC-11" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"waiting" | "failed">("waiting");

  useEffect(() => {
    let settled = false;

    const goToDestination = () => {
      if (settled) return;
      settled = true;
      const next = takeAuthNext() ?? "/";
      navigate({ to: next as any, replace: true });
    };

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && session) goToDestination();
    });

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (data.session) goToDestination();
      })
      .catch(() => {
        /* handled by the timeout below */
      });

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        setStatus("failed");
      }
    }, 12000);

    return () => {
      sub.subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, [navigate]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-16 text-center">
      {status === "waiting" ? (
        <>
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
          <p className="mt-4 text-sm text-muted-foreground">Finalizando seu acesso…</p>
        </>
      ) : (
        <>
          <h1 className="font-display text-xl font-bold text-foreground">
            Não foi possível concluir o acesso
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sua sessão não chegou até aqui. Tente entrar novamente.
          </p>
          <Link
            to="/auth"
            className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Tentar novamente
          </Link>
        </>
      )}
    </div>
  );
}
