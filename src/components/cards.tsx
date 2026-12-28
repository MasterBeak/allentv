import { Link } from "@tanstack/react-router";
import { artFocus, HEROES, PLATES, serviceById, type Title } from "@/data/catalog";

export function Wordmark({ large = false }: { large?: boolean }) {
  return (
    <span className={large ? "font-display text-5xl tracking-tight text-fg md:text-7xl" : "font-display text-2xl tracking-tight text-fg"}>
      Allen<span className="text-accent">TV</span>
    </span>
  );
}

export function PosterCard({ title, fill = false }: { title: Title; fill?: boolean }) {
  const service = serviceById(title.service);
  return (
    <Link
      to="/title/$titleId"
      params={{ titleId: title.id }}
      data-focus
      className={fill ? "poster-card poster-fill" : "poster-card"}
    >
      <img
        src={PLATES[title.plate] ?? PLATES[0]}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: artFocus(title.id) }}
      />
      <span className="poster-scrim absolute inset-0" />
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-3">
        <span className="font-display text-xl leading-tight text-fg">{title.name}</span>
        <span className="text-xs text-muted">
          {service.name} · {title.year}
        </span>
      </span>
    </Link>
  );
}

export function Row({ label, titles }: { label: string; titles: Title[] }) {
  if (!titles.length) return null;
  return (
    <section className="mt-8">
      <h2 className="page-pad mb-3 text-lg font-medium text-fg">{label}</h2>
      <div className="row-scroller page-pad flex gap-3 overflow-x-auto pb-6">
        {titles.map((title) => (
          <PosterCard key={title.id} title={title} />
        ))}
      </div>
    </section>
  );
}

export function heroSrc(title: Title) {
  return title.hero ? HEROES[title.hero] : (PLATES[title.plate] ?? PLATES[0]);
}
