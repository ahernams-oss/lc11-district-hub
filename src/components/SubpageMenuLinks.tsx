import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { BreakableText } from "./BreakableText";
import { BUILTIN_PARENTS, pagesForMenu, usePublishedPages, type SitePage, type PageMenu } from "@/lib/site-pages";
import { EVENT_YEARS } from "@/lib/event-years";

function PageBranch({ page, pages, onClick, visited, flyout = false }: { page: SitePage; pages: SitePage[]; onClick?: (() => void) | undefined; visited: Set<string>; flyout?: boolean }) {
  const [open, setOpen] = useState(false);
  if (visited.has(page.id)) return null;
  const children = pagesForMenu(pages, page.menu_key, `page:${page.id}`);
  const next = new Set([...visited, page.id]);
  return <div className={flyout ? "relative" : undefined} onMouseEnter={flyout ? () => setOpen(true) : undefined} onMouseLeave={flyout ? () => setOpen(false) : undefined} onBlur={flyout ? (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); } : undefined}>
    <div className="flex items-center">
      <Link to="/paginas/$slug" params={{ slug: page.slug }} onClick={onClick}
        className="min-w-0 flex-1 break-words px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary"
        activeProps={{ className: "text-primary bg-surface" }}><BreakableText text={page.menu_label || page.title} /></Link>
      {children.length > 0 && <Button variant="ghost" size="icon" aria-label={`Submenus de ${page.menu_label || page.title}`} aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDown className={flyout ? '-rotate-90' : open ? 'rotate-180' : undefined} /></Button>}
    </div>
    {open && <div className={flyout ? "absolute left-full top-0 z-50 w-64 rounded-md border border-border bg-background py-2 shadow-card" : "ml-3 border-l border-border pl-2"}>{children.map((child) => <PageBranch key={child.id} page={child} pages={pages} onClick={onClick} visited={next} flyout={flyout} />)}</div>}
  </div>;
}

export function BuiltinSubpageBranch({ parentKey, children, onClick, flyout = false }: { parentKey: string; children: ReactNode; onClick?: (() => void) | undefined; flyout?: boolean }) {
  const [open, setOpen] = useState(false);
  const { data = [] } = usePublishedPages();
  const parent = BUILTIN_PARENTS.find((item) => item.key === parentKey);
  if (!parent) return children;
  const pages = pagesForMenu(data, parent.menu, parentKey);
  if (!pages.length) return children;
  return <div className="relative min-w-0" onMouseEnter={flyout ? () => setOpen(true) : undefined} onMouseLeave={flyout ? () => setOpen(false) : undefined} onBlur={flyout ? (event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); } : undefined}>
    <div className="flex items-center"><div className="min-w-0 flex-1">{children}</div><Button variant="ghost" size="icon" aria-label={`Submenus de ${parent.label}`} aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDown className={flyout ? '-rotate-90' : open ? 'rotate-180' : undefined} /></Button></div>
    {open && <div className={flyout ? "absolute left-full top-0 z-50 w-64 rounded-md border border-border bg-background py-2 shadow-card" : "ml-3 border-l border-border pl-2"}>{pages.map((page) => <PageBranch key={page.id} page={page} pages={data} onClick={onClick} visited={new Set()} flyout={flyout} />)}</div>}
  </div>;
}

export function SubpageMenuLinks({ menu, onClick }: { menu: PageMenu; onClick?: () => void }) {
  const { data = [] } = usePublishedPages();
  return <>
    {menu === "eventos" && EVENT_YEARS.map((year) => <BuiltinSubpageBranch key={year} parentKey={`/eventos/ano/${year.replace('/', '-')}`} onClick={onClick}><Link to="/eventos/ano/$ano" params={{ ano: year.replace("/", "-") }} onClick={onClick}
      className="block px-4 py-2 text-sm text-foreground/80 hover:bg-surface hover:text-primary" activeProps={{ className: "text-primary bg-surface" }}>AL {year}</Link></BuiltinSubpageBranch>)}
    {pagesForMenu(data, menu).map((page) => <PageBranch key={page.id} page={page} pages={data} onClick={onClick} visited={new Set()} />)}
  </>;
}

export function SubpageDropdown({ menu, children, additionalItems }: { menu: PageMenu; children: ReactNode; additionalItems?: ReactNode }) {
  const { data = [] } = usePublishedPages();
  if (menu !== "eventos" && !additionalItems && pagesForMenu(data, menu).length === 0) return children;
  return <div className="group/subpage relative flex items-center">
    {children}<ChevronDown className="h-3 w-3 text-muted-foreground" />
    <div className={`absolute right-0 top-full hidden w-64 rounded-md border border-border bg-background py-2 shadow-card group-hover/subpage:block group-focus-within/subpage:block${additionalItems ? "" : " max-h-96 overflow-y-auto"}`}>
      {additionalItems}
      <SubpageMenuLinks menu={menu} />
    </div>
  </div>;
}