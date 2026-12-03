import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, ExternalLink, ChevronDown, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
const lionsLogoUrl = "/lions-logo.png";
import { useLeaders } from "@/lib/leaders";
import { useSiteContent, DEFAULT_CONEXAO_SUBMENU, type ConexaoMenuItem } from "@/lib/content";
import { BreakableText } from "@/components/BreakableText";
import { SubpageMenuLinks, SubpageDropdown, BuiltinSubpageBranch } from "@/components/SubpageMenuLinks";
import { ProtocolMenu } from "@/components/ProtocolMenu";
import { Button } from "@/components/ui/button";
import { TREASURY_DOCUMENTS } from "@/lib/treasury-documents";
import { MIDIAS_SUBMENU } from "@/lib/midias";

const inicioSubmenu = [
  { to: "/lions-internacional", label: "Sobre o Lions Internacional" },
  { to: "/sobre", label: "Sobre o Distrito LC-11" },
  { to: "/historia", label: "Nossa História" },
] as const;

const lideresSubmenu = [
  { to: "/governador", label: "Governador" },
  { to: "/vice-governador-1", label: "1º Vice-Governador" },
  { to: "/vice-governador-2", label: "2º Vice-Governador" },
  { to: "/ex-governadores", label: "Galeria de Ex-Governadores" },
] as const;

const lideresInstitucionaisSubmenu = [
  { to: "/lideres-lions-internacional", label: "Líderes Lions Internacional" },
  { to: "/lideres-area-iii", label: "Líderes Área III" },
  { to: "/lideres-dmlc", label: "Líderes DMLC" },
] as const;

const equipeGovernadorSubmenu = [
  { to: "/secretario", label: "Secretário Distrital" },
  { to: "/tesoureiro", label: "Tesoureiro Distrital" },
  { to: "/gat", label: "GAT" },
  { to: "/assessoria", label: "Assessorias" },
] as const;

const regioesSubmenu = [
  { to: "/clubes/regiao/a", label: "Região A" },
  { to: "/clubes/regiao/b", label: "Região B" },
  { to: "/clubes/regiao/c", label: "Região C" },
  { to: "/clubes/regiao/d", label: "Região D" },
  { to: "/clubes/regiao/e", label: "Região E" },
  { to: "/clubes/regiao/f", label: "Região F" },
] as const;

const atosGovernadorSubmenu = [
  { to: "/documentos/atos-governador/al-2026-2027", label: "AL 2026-2027" },
  { to: "/documentos/atos-governador/al-2027-2028", label: "AL 2027-2028" },
  { to: "/documentos/atos-governador/al-2028-2029", label: "AL 2028-2029" },
] as const;

const rgdYears = ["2026-2027", "2027-2028", "2028-2029"] as const;
const rgdItems = [
  { suffix: "1-rgd", label: "1ª RGD" },
  { suffix: "2-rgd", label: "2ª RGD" },
  { suffix: "3-rgd", label: "3ª RGD" },
  { suffix: "4-rgd", label: "4ª RGD" },
  { suffix: "convencao", label: "Convenção" },
] as const;
const rgdsConvencaoSubmenu = rgdYears.map((y) => ({
  label: `AL ${y}`,
  items: rgdItems.map((it) => ({
    to: `/documentos/rgds-convencao/al-${y}/${it.suffix}`,
    label: it.label,
  })),
}));

const documentosSubmenu = [
  { to: "/documentos/estatuto-lions-internacional", label: "Estatuto Lions Internacional" },
  { to: "/documentos/estatuto-dmlc", label: "Estatuto DMLC" },
  { to: "/documentos/estatuto-distrito-lc-11", label: "Estatuto Distrito LC-11" },
  { to: "/documentos/estatuto-padrao-clubes", label: "Estatuto Padrão dos Clubes" },
  { to: "/documentos/regulamento-sede", label: "Regulamento da Sede" },
  { to: "/documentos/documentos-diversos", label: "Documentos diversos" },
] as const;

function ConexaoSubmenuItems({
  items,
  mobile,
  onClick,
}: {
  items: ConexaoMenuItem[];
  mobile?: boolean;
  onClick?: () => void;
}) {
  const cls = mobile
    ? "ml-4 rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
    : "block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary";
  return (
    <>
      {items.map((s) => {
        const labelParts = s.label.split(/\s*\/\/\s*/);
        const labelNode = (
          <span className={labelParts.length > 1 ? "block" : undefined}>
            {labelParts.map((part, i) => (
              <span key={i} className={labelParts.length > 1 ? "block" : undefined}>
                {part}
              </span>
            ))}
          </span>
        );
        return /^https?:\/\//.test(s.to) ? (
          <a key={s.to} href={s.to} target="_blank" rel="noreferrer" onClick={onClick} className={cls}>
            {labelNode}
          </a>
        ) : (
          <BuiltinSubpageBranch key={s.to} parentKey={s.to} onClick={onClick}><Link
            key={s.to}
            to={s.to as any}
            onClick={onClick}
            className={cls}
            activeProps={{ className: "text-primary bg-surface" }}
          >
            {labelNode}
          </Link></BuiltinSubpageBranch>
        );
      })}
    </>
  );
}

const nav = [
  { to: "/projetos", label: "Projetos", menu: "projetos" },
  { to: "/midias", label: "Mídias", menu: "noticias" },
  { to: "/eventos", label: "Eventos", menu: "eventos" },
] as const;

function MidiasSubmenuItems({ mobile, onClick }: { mobile?: boolean; onClick?: (() => void) | undefined }) {
  const className = mobile
    ? "rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
    : "block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary";
  return <>
    {MIDIAS_SUBMENU.map((item) => (
      <BuiltinSubpageBranch key={item.to} parentKey={item.to} onClick={onClick}>
        <Link to={item.to} onClick={onClick} className={className} activeProps={{ className: "text-primary bg-surface" }}>
          {item.label}
        </Link>
      </BuiltinSubpageBranch>
    ))}
  </>;
}

function DesktopNav() {
  const [inicioOpen, setInicioOpen] = useState(false);
  const [lideresOpen, setLideresOpen] = useState(false);
  const [clubesOpen, setClubesOpen] = useState(false);
  const [documentosOpen, setDocumentosOpen] = useState(false);
  const [conexaoOpen, setConexaoOpen] = useState(false);
  const { items: conexaoItems } = useSiteContent("conexao-solidaria-menu", DEFAULT_CONEXAO_SUBMENU);

  return (
    <nav className="flex min-w-0 items-center justify-center gap-1 2xl:gap-3">
      <div
        className="relative"
        onMouseEnter={() => setInicioOpen(true)}
        onMouseLeave={() => setInicioOpen(false)}
        onFocus={() => setInicioOpen(true)}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-surface hover:text-primary 2xl:px-3"
          activeProps={{ className: "text-primary bg-surface" }}
          activeOptions={{ exact: true }}
        >
          Início <ChevronDown className="h-3.5 w-3.5" />
        </Link>
        {inicioOpen && (
          <div className="absolute left-0 top-full w-64 rounded-md border border-border bg-background py-2 shadow-card">
            <SubpageMenuLinks menu="inicio" />
            {inicioSubmenu.map((s) => (
              <BuiltinSubpageBranch key={s.to} parentKey={s.to}><Link
                key={s.to}
                to={s.to}
                className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
                activeProps={{ className: "text-primary bg-surface" }}
              >
                {s.label}
              </Link></BuiltinSubpageBranch>
            ))}
            <ProtocolMenu />
          </div>
        )}
      </div>

      <div
        className="relative"
        onMouseEnter={() => setLideresOpen(true)}
        onMouseLeave={() => setLideresOpen(false)}
      >
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-surface hover:text-primary 2xl:px-3"
        >
          Líderes <ChevronDown className="h-3.5 w-3.5" />
        </button>
        {lideresOpen && (
          <div className="absolute left-0 top-full w-72 rounded-md border border-border bg-background py-2 shadow-card">
            <SubpageMenuLinks menu="lideres" />
            <div className="group/gov relative">
              <BuiltinSubpageBranch parentKey="/governador"><Link
                to="/governador"
                className="flex items-center justify-between px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
                activeProps={{ className: "text-primary bg-surface" }}
              >
                Governador <ChevronDown className="h-3.5 w-3.5 -rotate-90" />
              </Link></BuiltinSubpageBranch>
              <div className="absolute left-full top-0 hidden w-56 rounded-md border border-border bg-background py-2 shadow-card group-hover/gov:block">
                {equipeGovernadorSubmenu.map((s) => (
                  <BuiltinSubpageBranch key={s.to} parentKey={s.to}><Link
                    key={s.to}
                    to={s.to}
                    className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
                    activeProps={{ className: "text-primary bg-surface" }}
                  >
                    {s.label}
                  </Link></BuiltinSubpageBranch>
                ))}
              </div>
            </div>
            {lideresSubmenu.slice(1).map((s) => (
              <BuiltinSubpageBranch key={s.to} parentKey={s.to}><Link
                key={s.to}
                to={s.to}
                className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
                activeProps={{ className: "text-primary bg-surface" }}
              >
                {s.label}
              </Link></BuiltinSubpageBranch>
            ))}
            <div className="mt-2 border-t border-border pt-2" aria-label="Lideranças institucionais">
              {lideresInstitucionaisSubmenu.map((s) => (
                <BuiltinSubpageBranch key={s.to} parentKey={s.to}><Link key={s.to} to={s.to}
                  className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
                  activeProps={{ className: "text-primary bg-surface" }}>
                  {s.label}
                </Link></BuiltinSubpageBranch>
              ))}
            </div>
          </div>
        )}
      </div>

      <div
        className="relative"
        onMouseEnter={() => setClubesOpen(true)}
        onMouseLeave={() => setClubesOpen(false)}
      >
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-surface hover:text-primary 2xl:px-3"
        >
          Clubes e Leões <ChevronDown className="h-3.5 w-3.5" />
        </button>
        {clubesOpen && (
          <div className="absolute left-0 top-full w-56 rounded-md border border-border bg-background py-2 shadow-card">
            <SubpageMenuLinks menu="clubes" />
            <BuiltinSubpageBranch parentKey="/clubes/grandes-leoes"><Link
              to="/clubes/grandes-leoes"
              className="block bg-gold px-4 py-2 text-sm font-semibold text-gold-foreground hover:bg-gold/85"
              activeProps={{ className: "ring-2 ring-inset ring-primary" }}
            >
              Grandes Leões
            </Link></BuiltinSubpageBranch>
            <BuiltinSubpageBranch parentKey="/clubes"><Link
              to="/clubes"
              className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
              activeProps={{ className: "text-primary bg-surface" }}
              activeOptions={{ exact: true }}
            >
              Geral
            </Link></BuiltinSubpageBranch>
            <BuiltinSubpageBranch parentKey="/clubes/es"><Link
              to="/clubes/es"
              className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
              activeProps={{ className: "text-primary bg-surface" }}
            >
              Clubes do ES
            </Link></BuiltinSubpageBranch>
            <BuiltinSubpageBranch parentKey="/clubes/rj"><Link
              to="/clubes/rj"
              className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
              activeProps={{ className: "text-primary bg-surface" }}
            >
              Clubes do RJ
            </Link></BuiltinSubpageBranch>
            <div className="group/regiao relative">
              <button
                type="button"
                className="flex w-full items-center justify-between px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
              >
                Região <ChevronDown className="h-3.5 w-3.5 -rotate-90" />
              </button>
              <div className="absolute left-full top-0 hidden w-44 rounded-md border border-border bg-background py-2 shadow-card group-hover/regiao:block">
                {regioesSubmenu.map((r) => (
                  <BuiltinSubpageBranch key={r.to} parentKey={r.to}><Link
                    key={r.to}
                    to={r.to as any}
                    className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
                    activeProps={{ className: "text-primary bg-surface" }}
                  >
                    {r.label}
                  </Link></BuiltinSubpageBranch>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        className="relative"
        onMouseEnter={() => setDocumentosOpen(true)}
        onMouseLeave={() => setDocumentosOpen(false)}
      >
        <Link
          to="/documentos"
          className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-surface hover:text-primary 2xl:px-3"
          activeProps={{ className: "text-primary bg-surface" }}
        >
          Documentos <ChevronDown className="h-3.5 w-3.5" />
        </Link>
        {documentosOpen && (
          <div className="absolute left-0 top-full w-72 rounded-md border border-border bg-background py-2 shadow-card">
            <SubpageMenuLinks menu="documentos" />
            <div className="group/atos relative">
              <button
                type="button"
                className="flex w-full items-center justify-between px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
              >
                Atos do(a) Governador(a) <ChevronDown className="h-3.5 w-3.5 -rotate-90" />
              </button>
              <div className="absolute left-full top-0 hidden w-56 rounded-md border border-border bg-background py-2 shadow-card group-hover/atos:block">
                {atosGovernadorSubmenu.map((s) => (
                  <BuiltinSubpageBranch key={s.to} parentKey={s.to}><Link
                    key={s.to}
                    to={s.to as any}
                    className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
                    activeProps={{ className: "text-primary bg-surface" }}
                  >
                    {s.label}
                  </Link></BuiltinSubpageBranch>
                ))}
              </div>
            </div>
            <div className="group/rgd relative">
              <button
                type="button"
                className="flex w-full items-center justify-between px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
              >
                RGDs e Convenção <ChevronDown className="h-3.5 w-3.5 -rotate-90" />
              </button>
              <div className="absolute left-full top-0 hidden w-56 rounded-md border border-border bg-background py-2 shadow-card group-hover/rgd:block">
                {rgdsConvencaoSubmenu.map((g) => (
                  <div key={g.label} className="group/rgdy relative">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
                    >
                      {g.label} <ChevronDown className="h-3.5 w-3.5 -rotate-90" />
                    </button>
                    <div className="absolute left-full top-0 hidden w-48 rounded-md border border-border bg-background py-2 shadow-card group-hover/rgdy:block">
                      {g.items.map((s) => (
                        <BuiltinSubpageBranch key={s.to} parentKey={s.to}><Link
                          key={s.to}
                          to={s.to as any}
                          className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
                          activeProps={{ className: "text-primary bg-surface" }}
                        >
                          {s.label}
                        </Link></BuiltinSubpageBranch>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="group/tesouraria relative">
              <Button variant="ghost" className="h-auto w-full justify-between rounded-none px-4 py-2 text-sm font-normal text-foreground/80 hover:bg-surface hover:text-primary">
                Tesouraria <ChevronDown className="h-3.5 w-3.5 -rotate-90" />
              </Button>
              <div className="absolute left-full top-0 hidden w-56 rounded-md border border-border bg-background py-2 shadow-card group-hover/tesouraria:block group-focus-within/tesouraria:block">
                {TREASURY_DOCUMENTS.map((item) => (
                  <BuiltinSubpageBranch key={item.path} parentKey={`/documentos/${item.path}`}>
                    <Link to="/documentos/$" params={{ _splat: item.path }} className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary" activeProps={{ className: "text-primary bg-surface" }}>
                      {item.label}
                    </Link>
                  </BuiltinSubpageBranch>
                ))}
                <Link to="/dolar-leonistico" className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary" activeProps={{ className: "text-primary bg-surface" }}>
                  Dólar Leonístico
                </Link>
              </div>
            </div>
            {documentosSubmenu.map((s) => (
              <BuiltinSubpageBranch key={s.to} parentKey={s.to}><Link
                key={s.to}
                to={s.to as any}
                className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
                activeProps={{ className: "text-primary bg-surface" }}
              >
                {s.label}
              </Link></BuiltinSubpageBranch>
            ))}
          </div>
        )}
      </div>

      {nav.map((item) => (
        <SubpageDropdown key={item.to} menu={item.menu} {...(item.to === "/midias" ? { additionalItems: <MidiasSubmenuItems /> } : {})}>
        <Link
          to={item.to}
          className="rounded-md px-2 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-surface hover:text-primary 2xl:px-3"
          activeProps={{ className: "text-primary bg-surface" }}
        >
          {item.label}
        </Link>
        </SubpageDropdown>
      ))}
      <div
        className="relative"
        onMouseEnter={() => setConexaoOpen(true)}
        onMouseLeave={() => setConexaoOpen(false)}
      >
        <Link
          to="/conexao-solidaria"
          className="flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-surface hover:text-primary 2xl:px-3"
          activeProps={{ className: "text-primary bg-surface" }}
        >
          Conexão Solidária <ChevronDown className="h-3.5 w-3.5" />
        </Link>
        {conexaoOpen && (
          <div className="absolute left-0 top-full z-50 w-64 rounded-md border border-border bg-card p-2 shadow-elegant">
            <ConexaoSubmenuItems items={conexaoItems} />
            <SubpageMenuLinks menu="conexao" />
          </div>
        )}
      </div>
      <SubpageDropdown menu="dados"><a
        href="https://lookerstudio.google.com/reporting/59bed738-bb40-496a-99a1-ff4b9dd931e3/page/dfKpF"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 rounded-md border-2 border-primary bg-gold px-3 py-2 text-sm font-semibold text-gold-foreground shadow-sm transition-colors hover:bg-gold/90 2xl:px-4"
      >
        Dados <ExternalLink className="h-3.5 w-3.5" />
      </a></SubpageDropdown>
      <SubpageDropdown menu="lcif"><Link
        to="/lcif"
        className="rounded-md border-2 border-gold bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-deep 2xl:px-4"
        activeProps={{ className: "bg-primary-deep border-gold ring-2 ring-gold/50" }}
      >
        LCIF
      </Link></SubpageDropdown>
      <SubpageDropdown menu="idll"><Button asChild variant="outline" className="border-2 border-primary bg-gold text-gold-foreground shadow-sm hover:bg-gold/90">
        <Link to="/idll" activeProps={{ className: "ring-2 ring-primary/30" }}>IDLL</Link>
      </Button></SubpageDropdown>
    </nav>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { items: conexaoItems } = useSiteContent("conexao-solidaria-menu", DEFAULT_CONEXAO_SUBMENU);

  const { data: governadores } = useLeaders("governador");
  const governador = governadores?.[0];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto grid h-16 max-w-[1800px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="flex shrink-0 items-center gap-2" onClick={() => setOpen(false)}>
            <img src={lionsLogoUrl} alt="Lions Clubs International" className="h-10 w-10 object-contain" />
            <div className="leading-tight">
              <div className="whitespace-nowrap font-display text-sm font-bold text-foreground">Distrito LC-11</div>
              <div className="hidden whitespace-nowrap text-[10px] uppercase tracking-wider text-muted-foreground 2xl:block">
                Lions Clubs International
              </div>
            </div>
          </Link>
        </div>
        <div className="flex justify-center">
          {governador?.photo_url && (
            <Link
              to="/governador"
              onClick={() => setOpen(false)}
              className="hidden shrink-0 items-center gap-3 rounded-lg border border-border bg-surface/50 px-3 py-2 transition-colors hover:bg-surface sm:flex"
              title={`Governador${governador.name ? `: ${governador.name}` : ""}`}
            >
              <img
                src={governador.photo_url}
                alt={governador.name ? `Governador ${governador.name}` : "Governador"}
                className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-primary/30"
              />
              <div className="hidden min-w-0 md:block">
                <div className="text-[9px] font-bold uppercase tracking-wider leading-tight text-primary">Governador</div>
                <div className={cn("font-display text-xs font-semibold leading-tight text-foreground mt-0.5", !governador.name?.includes(" // ") && "whitespace-nowrap")}>
                  {governador.name?.split(" // ").map((part, i) => (
                    <span key={i} className="block">
                      {part}
                    </span>
                  ))}
                </div>
              </div>
              {governador.pin_url && (
                <img
                  src={governador.pin_url}
                  alt="PIN do Governador"
                  className="h-10 w-auto max-w-10 shrink-0 object-contain"
                />
              )}
            </Link>
          )}
        </div>
        <div className="flex min-w-0 items-center justify-end gap-2">
          <Link
            to="/doar"
            className="ml-1 inline-flex items-center justify-center rounded-md bg-gold px-3 py-2 text-sm font-semibold text-gold-foreground shadow-card transition-transform hover:scale-105 2xl:ml-2 2xl:px-4"
          >
            Doar
          </Link>
          <a
            href="https://connecta.lionslc11.org.br/"
            target="_blank"
            rel="noreferrer"
            className="ml-1 hidden items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold tracking-wide text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary-deep hover:shadow-md active:scale-95 group sm:inline-flex 2xl:px-5"
          >
            <span>Lions Connecta</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-90 transition-opacity group-hover:opacity-100" />
          </a>
          <a
            href="https://lionsinternational.my.site.com/s/login/?language=pt_BR"
            target="_blank"
            rel="noreferrer"
            className="ml-1 hidden items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold tracking-wide text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary-deep hover:shadow-md active:scale-95 group sm:inline-flex 2xl:px-5"
          >
            <span className="font-sitka text-sm font-semibold"><span className="font-engraved text-gold">Lion</span>PORTAL</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-90 transition-opacity group-hover:opacity-100" />
          </a>

          <button
            onClick={() => setOpen((v) => !v)}
            className="inline-flex shrink-0 items-center justify-center rounded-md p-2 text-foreground 2xl:hidden"
            aria-label="Abrir menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      <div className="relative hidden border-t border-border bg-background/95 2xl:block">
        <div className="mx-auto flex h-12 max-w-[1800px] items-center justify-center px-4 sm:px-6 lg:px-8">
          <DesktopNav />
        </div>
        <a
          href="https://webmail.lionslc11.org.br/"
          target="_blank"
          rel="noreferrer"
          title="Webmail"
          aria-label="Abrir webmail"
          className="absolute right-4 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-md border-2 border-primary bg-primary p-1.5 text-primary-foreground shadow-sm transition-colors hover:bg-primary-deep lg:right-8"
        >
          <Mail className="h-4 w-4" />
        </a>
      </div>

      <div className={cn("max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border 2xl:hidden", open ? "block" : "hidden")}>
        <nav className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6">
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-surface"
            activeProps={{ className: "text-primary bg-surface" }}
            activeOptions={{ exact: true }}
          >
            Início
          </Link>
          <div className="ml-3 flex flex-col gap-2 border-l border-border pl-3">
            <SubpageMenuLinks menu="inicio" onClick={() => setOpen(false)} />
            {inicioSubmenu.map((s) => (
              <BuiltinSubpageBranch key={s.to} parentKey={s.to} onClick={() => setOpen(false)}><Link
                key={s.to}
                to={s.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
                activeProps={{ className: "text-primary bg-surface" }}
              >
                {s.label}
              </Link></BuiltinSubpageBranch>
            ))}
            <ProtocolMenu mobile onNavigate={() => setOpen(false)} />
          </div>
          <div className="mt-2 px-3 py-2 text-base font-medium text-foreground">Líderes</div>
          <div className="ml-3 flex flex-col gap-2 border-l border-border pl-3">
            <SubpageMenuLinks menu="lideres" onClick={() => setOpen(false)} />
            <BuiltinSubpageBranch parentKey="/governador" onClick={() => setOpen(false)}><Link
              to="/governador"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 hover:bg-surface"
              activeProps={{ className: "text-primary bg-surface" }}
            >
              Governador
            </Link></BuiltinSubpageBranch>
            <div className="ml-3 flex flex-col gap-2 border-l border-border pl-3">
              {equipeGovernadorSubmenu.map((s) => (
                <BuiltinSubpageBranch key={s.to} parentKey={s.to} onClick={() => setOpen(false)}><Link
                  key={s.to}
                  to={s.to}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
                  activeProps={{ className: "text-primary bg-surface" }}
                >
                  {s.label}
                </Link></BuiltinSubpageBranch>
              ))}
            </div>
            {lideresSubmenu.slice(1).map((s) => (
              <BuiltinSubpageBranch key={s.to} parentKey={s.to} onClick={() => setOpen(false)}><Link
                key={s.to}
                to={s.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
                activeProps={{ className: "text-primary bg-surface" }}
              >
                {s.label}
              </Link></BuiltinSubpageBranch>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-2" aria-label="Lideranças institucionais">
              {lideresInstitucionaisSubmenu.map((s) => (
                <BuiltinSubpageBranch key={s.to} parentKey={s.to} onClick={() => setOpen(false)}><Link key={s.to} to={s.to} onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
                  activeProps={{ className: "text-primary bg-surface" }}>
                  {s.label}
                </Link></BuiltinSubpageBranch>
              ))}
            </div>
          </div>
          <div className="mt-1 px-3 py-2 text-base font-medium text-foreground">Clubes e Leões</div>
          <div className="ml-3 flex flex-col gap-1 border-l border-border pl-3">
            <SubpageMenuLinks menu="clubes" onClick={() => setOpen(false)} />
            <BuiltinSubpageBranch parentKey="/clubes/grandes-leoes" onClick={() => setOpen(false)}><Link
              to="/clubes/grandes-leoes"
              onClick={() => setOpen(false)}
              className="rounded-md bg-gold px-3 py-2 text-sm font-semibold text-gold-foreground hover:bg-gold/85"
              activeProps={{ className: "ring-2 ring-inset ring-primary" }}
            >
              Grandes Leões
            </Link></BuiltinSubpageBranch>
            <BuiltinSubpageBranch parentKey="/clubes" onClick={() => setOpen(false)}><Link
              to="/clubes"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
              activeProps={{ className: "text-primary bg-surface" }}
              activeOptions={{ exact: true }}
            >
              Geral
            </Link></BuiltinSubpageBranch>
            <BuiltinSubpageBranch parentKey="/clubes/es" onClick={() => setOpen(false)}><Link
              to="/clubes/es"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
              activeProps={{ className: "text-primary bg-surface" }}
            >
              Clubes do ES
            </Link></BuiltinSubpageBranch>
            <BuiltinSubpageBranch parentKey="/clubes/rj" onClick={() => setOpen(false)}><Link
              to="/clubes/rj"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
              activeProps={{ className: "text-primary bg-surface" }}
            >
              Clubes do RJ
            </Link></BuiltinSubpageBranch>
            <div className="mt-1 px-3 py-1 text-sm font-medium text-foreground/70">Região</div>
            <div className="ml-3 flex flex-col gap-1 border-l border-border pl-3">
              {regioesSubmenu.map((r) => (
                <BuiltinSubpageBranch key={r.to} parentKey={r.to} onClick={() => setOpen(false)}><Link
                  key={r.to}
                  to={r.to as any}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
                  activeProps={{ className: "text-primary bg-surface" }}
                >
                  {r.label}
                </Link></BuiltinSubpageBranch>
              ))}
            </div>
          </div>
          <Link
            to="/documentos"
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-surface"
            activeProps={{ className: "text-primary bg-surface" }}
          >
            Documentos
          </Link>
          <div className="ml-3 flex flex-col gap-1 border-l border-border pl-3">
            <SubpageMenuLinks menu="documentos" onClick={() => setOpen(false)} />
            <div className="px-3 py-1 text-sm font-medium text-foreground/70">Atos do(a) Governador(a)</div>
            <div className="ml-3 flex flex-col gap-1 border-l border-border pl-3">
              {atosGovernadorSubmenu.map((s) => (
                <BuiltinSubpageBranch key={s.to} parentKey={s.to} onClick={() => setOpen(false)}><Link
                  key={s.to}
                  to={s.to as any}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
                  activeProps={{ className: "text-primary bg-surface" }}
                >
                  {s.label}
                </Link></BuiltinSubpageBranch>
              ))}
            </div>
            <div className="px-3 py-1 text-sm font-medium text-foreground/70">RGDs e Convenção</div>
            <div className="ml-3 flex flex-col gap-2 border-l border-border pl-3">
              {rgdsConvencaoSubmenu.map((g) => (
                <div key={g.label}>
                  <div className="px-3 py-1 text-xs font-medium uppercase tracking-wide text-foreground/60"><BreakableText text={g.label} /></div>
                  <div className="ml-3 flex flex-col gap-1 border-l border-border pl-3">
                    {g.items.map((s) => (
                      <BuiltinSubpageBranch key={s.to} parentKey={s.to} onClick={() => setOpen(false)}><Link
                        key={s.to}
                        to={s.to as any}
                        onClick={() => setOpen(false)}
                        className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
                        activeProps={{ className: "text-primary bg-surface" }}
                      >
                        {s.label}
                      </Link></BuiltinSubpageBranch>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="px-3 py-1 text-sm font-medium text-foreground/70">Tesouraria</div>
            <div className="ml-3 flex flex-col gap-1 border-l border-border pl-3">
              {TREASURY_DOCUMENTS.map((item) => (
                <BuiltinSubpageBranch key={item.path} parentKey={`/documentos/${item.path}`} onClick={() => setOpen(false)}>
                  <Link to="/documentos/$" params={{ _splat: item.path }} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface" activeProps={{ className: "text-primary bg-surface" }}>
                    {item.label}
                  </Link>
                </BuiltinSubpageBranch>
              ))}
              <Link to="/dolar-leonistico" onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface" activeProps={{ className: "text-primary bg-surface" }}>
                Dólar Leonístico
              </Link>
            </div>
            {documentosSubmenu.map((s) => (
              <BuiltinSubpageBranch key={s.to} parentKey={s.to} onClick={() => setOpen(false)}><Link
                key={s.to}
                to={s.to as any}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-surface"
                activeProps={{ className: "text-primary bg-surface" }}
              >
                {s.label}
              </Link></BuiltinSubpageBranch>
            ))}
          </div>
          {nav.map((item) => (
            <div key={item.to}>
            <Link
              to={item.to}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-surface"
              activeProps={{ className: "text-primary bg-surface" }}
            >
              {item.label}
            </Link>
            <div className="ml-3 flex flex-col gap-1 border-l border-border pl-3">
              {item.to === "/midias" && <MidiasSubmenuItems mobile onClick={() => setOpen(false)} />}
              <SubpageMenuLinks menu={item.menu} onClick={() => setOpen(false)} />
            </div>
            </div>
          ))}
          <Link
            to="/conexao-solidaria"
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-2 text-base font-medium text-foreground hover:bg-surface"
            activeProps={{ className: "text-primary bg-surface" }}
          >
            Conexão Solidária
          </Link>
          <ConexaoSubmenuItems items={conexaoItems} mobile onClick={() => setOpen(false)} />
          <SubpageMenuLinks menu="conexao" onClick={() => setOpen(false)} />
          <a
            href="https://lookerstudio.google.com/reporting/59bed738-bb40-496a-99a1-ff4b9dd931e3/page/dfKpF"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-primary bg-gold px-3 py-2 text-base font-semibold text-gold-foreground shadow-sm hover:bg-gold/90"
          >
            Dados <ExternalLink className="h-4 w-4" />
          </a>
          <SubpageMenuLinks menu="dados" onClick={() => setOpen(false)} />
          <Link
            to="/lcif"
            onClick={() => setOpen(false)}
            className="rounded-md border-2 border-gold bg-primary px-3 py-2 text-base font-semibold text-primary-foreground shadow-sm hover:bg-primary-deep"
            activeProps={{ className: "bg-primary-deep border-gold ring-2 ring-gold/50" }}
          >
            LCIF
          </Link>
          <SubpageMenuLinks menu="lcif" onClick={() => setOpen(false)} />
          <Button asChild variant="outline" className="border-2 border-primary bg-gold text-gold-foreground hover:bg-gold/90">
            <Link to="/idll" onClick={() => setOpen(false)}>IDLL</Link>
          </Button>
          <SubpageMenuLinks menu="idll" onClick={() => setOpen(false)} />
          <Link
            to="/doar"
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex items-center justify-center rounded-md bg-gold px-4 py-2.5 text-sm font-semibold text-gold-foreground"
          >
            Doar agora
          </Link>
          <a
            href="https://connecta.lionslc11.org.br/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-md border border-border px-4 py-2.5 text-sm font-medium"
          >
            Acessar Lions Connecta <ExternalLink className="h-4 w-4" />
          </a>
          <a
            href="https://lionsinternational.my.site.com/s/login/?language=pt_BR"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold tracking-wide text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary-deep hover:shadow-md active:scale-95 group"
          >
            <span className="font-sitka text-sm font-semibold"><span className="font-engraved text-gold">Lion</span>PORTAL</span>
            <ExternalLink className="h-4 w-4 opacity-90 transition-opacity group-hover:opacity-100" />
          </a>
          <a
            href="https://webmail.lionslc11.org.br/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md border-2 border-primary bg-primary px-3 py-2 text-base font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-deep"
          >
            <Mail className="h-4 w-4" /> Webmail
          </a>
        </nav>
      </div>

      {(governador?.message || governador?.motto) && (
        <div className="border-t border-primary/20 bg-gradient-to-r from-primary/90 via-primary to-primary/90">
          <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
            <p className="text-center font-display text-sm font-semibold italic tracking-wide text-primary-foreground sm:text-base">
              <BreakableText text={governador?.message || `“${governador?.motto}”`} />
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
