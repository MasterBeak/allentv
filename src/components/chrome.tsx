import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Film, Search, SlidersHorizontal, Tv, Users, X } from "lucide-react";
import { serviceById } from "@/data/catalog";
import { useActiveProfile, useVisible } from "@/lib/library";
import { useUi } from "@/lib/ui";
import { cn } from "@/lib/cn";
import { PosterCard, Wordmark } from "@/components/cards";

const NAV = [
  { to: "/", label: "Home", exact: true },
  { to: "/movies", label: "Movies", exact: false },
  { to: "/shows", label: "Shows", exact: false },
  { to: "/list", label: "My list", exact: false },
] as const;

export function TopBar() {
  const profile = useActiveProfile();
  const openSearch = useUi((state) => state.openSearch);
  const path = useRouterState({ select: (state) => state.location.pathname });

  const links = (label: string) => (
    <nav className="flex min-w-0 items-center gap-1 overflow-x-auto" aria-label={label}>
      {NAV.map((item) => {
        const active = item.exact ? path === item.to : path.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            data-focus
            className={cn(
              "shrink-0 rounded-full px-3 py-2 text-sm font-medium",
              active ? "bg-surface text-accent" : "text-muted hover:text-fg",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <div className="page-pad flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
        <Link to="/" data-focus className="shrink-0 rounded-md" aria-label="AllenTV home">
          <Wordmark />
        </Link>
        <div className="hidden min-w-0 flex-1 md:block">{links("Browse")}</div>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" data-focus className="btn btn-ghost min-h-11 shrink-0 px-3" onClick={openSearch}>
            <Search className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </button>
          <Link to="/services" data-focus className="btn btn-ghost min-h-11 shrink-0 px-3" aria-label="Your services">
            <SlidersHorizontal className="size-4" aria-hidden="true" />
          </Link>
          <Link
            to="/profiles"
            data-focus
            className="btn btn-line min-h-11 shrink-0 px-3"
            aria-label={profile ? `Watching as ${profile.name}` : "Who's watching"}
          >
            <Users className="size-4" aria-hidden="true" />
            <span className="max-w-24 truncate">{profile?.name ?? "Profile"}</span>
          </Link>
        </div>
        <div className="w-full md:hidden">{links("Sections")}</div>
      </div>
    </header>
  );
}

export function SearchOverlay() {
  const open = useUi((state) => state.searchOpen);
  const close = useUi((state) => state.closeSearch);
  const visible = useVisible();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    const id = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(id);
  }, [open]);

  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return visible.slice(0, 12);
    return visible.filter((title) => {
      const service = serviceById(title.service).name.toLowerCase();
      return (
        title.name.toLowerCase().includes(q) ||
        title.blurb.toLowerCase().includes(q) ||
        service.includes(q) ||
        title.genres.some((genre) => genre.toLowerCase().includes(q))
      );
    });
  }, [query, visible]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-bg/95">
      <div className="page-pad mx-auto flex max-w-6xl items-center gap-3 py-5">
        <Search className="size-5 shrink-0 text-accent" aria-hidden="true" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Movies, shows, or a service"
          data-focus
          aria-label="Search your shelf"
          className="min-w-0 flex-1 bg-transparent font-display text-3xl text-fg outline-none placeholder:text-muted"
        />
        <button type="button" data-focus className="btn btn-ghost min-h-11 px-3" onClick={close}>
          <X className="size-4" aria-hidden="true" />
          Close
        </button>
      </div>
      <p className="page-pad text-sm text-muted">
        {query.trim() ? `${hits.length} on your plans` : "From the services you already turned on"}
      </p>
      {hits.length === 0 ? (
        <p className="page-pad mt-10 text-lg text-fg">Nothing on your shelf matches that.</p>
      ) : (
        <div className="page-pad mt-6 grid grid-cols-2 gap-3 pb-16 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {hits.map((title) => (
            <div key={title.id} onClick={close}>
            <PosterCard title={title} fill />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EmptyShelf({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <main className="page-pad mx-auto flex min-h-[70dvh] max-w-xl flex-col justify-center gap-4">
      <Film className="size-8 text-accent" aria-hidden="true" />
      <h1 className="font-display text-4xl text-fg">{title}</h1>
      <p className="text-muted">{body}</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/services" data-focus className="btn btn-primary">
          Edit services
        </Link>
        <Link to="/profiles" data-focus className="btn btn-ghost">
          <Tv className="size-4" aria-hidden="true" />
          Switch profile
        </Link>
      </div>
    </main>
  );
}
