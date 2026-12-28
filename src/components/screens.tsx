import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Play, Plus } from "lucide-react";
import { serviceById, titleById, watchUrl, type Title } from "@/data/catalog";
import { useActiveProfile, useLibrary, useVisible } from "@/lib/library";
import { featuredTitles, genreRows, homeRows, relatedTitles } from "@/lib/shelf";
import { heroSrc, PosterCard, Row } from "@/components/cards";
import { EmptyShelf } from "@/components/chrome";

export function HomeScreen() {
  const visible = useVisible();
  const profile = useActiveProfile();
  const [index, setIndex] = useState(0);
  const heroes = featuredTitles(visible);
  const safeIndex = heroes.length === 0 ? 0 : index % heroes.length;
  const feature = heroes[safeIndex];

  useEffect(() => {
    setIndex(0);
  }, [profile?.id]);

  if (!profile) return null;
  if (!visible.length || !feature) {
    return (
      <EmptyShelf
        title="This shelf is empty tonight."
        body={
          profile.familyOnly
            ? "Family night hides anything over PG-13. Turn on a family plan, or switch to After dark."
            : "Turn on at least one service you already pay for."
        }
      />
    );
  }

  const rows = homeRows(visible, profile);

  return (
    <main>
      <Hero
        title={feature}
        count={heroes.length}
        onPrev={() => setIndex((value) => (value - 1 + heroes.length) % heroes.length)}
        onNext={() => setIndex((value) => (value + 1) % heroes.length)}
      />
      {rows.map((row) => (
        <Row key={row.label} label={row.label} titles={row.items} />
      ))}
    </main>
  );
}

function Hero({
  title,
  count,
  onPrev,
  onNext,
}: {
  title: Title;
  count: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const service = serviceById(title.service);
  const saved = useLibrary((state) =>
    state.profiles.find((profile) => profile.id === state.activeProfileId)?.list.includes(title.id),
  );
  const toggle = useLibrary((state) => state.toggleList);
  const mark = useLibrary((state) => state.markOpened);

  return (
    <section className="hero">
      <img
        key={heroSrc(title)}
        src={heroSrc(title)}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="hero-scrim absolute inset-0" />
      <div key={title.id} className="hero-copy page-pad">
        <p className="rise text-sm font-medium tracking-widest text-accent uppercase">{service.name}</p>
        <h1 className="rise rise-2 mt-3 font-display text-5xl leading-none text-fg md:text-7xl">{title.name}</h1>
        <p className="rise rise-3 mt-4 flex flex-wrap items-center gap-2 text-sm text-muted">
          <span className="rounded border border-line px-1.5 py-0.5">{title.rating}</span>
          <span>{title.year}</span>
          <span>{title.length}</span>
          <span>{title.genres.join(" · ")}</span>
        </p>
        <p className="rise rise-3 mt-4 max-w-xl text-base text-fg md:text-lg">{title.blurb}</p>
        <div className="rise rise-3 mt-6 flex flex-wrap gap-3">
          <a
            data-focus
            className="btn btn-primary"
            href={watchUrl(title)}
            target="_blank"
            rel="noreferrer"
            onClick={() => mark(title.id)}
          >
            <Play className="size-4" aria-hidden="true" />
            Play on {service.name}
          </a>
          <button type="button" data-focus className="btn btn-ghost" onClick={() => toggle(title.id)}>
            <ListIcon saved={Boolean(saved)} />
            {saved ? "On my list" : "My list"}
          </button>
          <Link to="/title/$titleId" params={{ titleId: title.id }} data-focus className="btn btn-line">
            Details
          </Link>
          {count > 1 ? (
            <>
              <button type="button" data-focus className="btn btn-line" onClick={onPrev}>
                Previous
              </button>
              <button type="button" data-focus className="btn btn-line" onClick={onNext}>
                Next pick
              </button>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function ListIcon({ saved }: { saved: boolean }) {
  return (
    <span className="icon-pair size-4">
      <Check className={saved ? "icon-swap icon-in size-4" : "icon-swap icon-out size-4"} aria-hidden="true" />
      <Plus className={saved ? "icon-swap icon-out size-4" : "icon-swap icon-in size-4"} aria-hidden="true" />
    </span>
  );
}

export function CollectionScreen({ kind }: { kind: "movie" | "series" }) {
  const visible = useVisible().filter((title) => title.kind === kind);
  const label = kind === "movie" ? "Movies" : "Shows";
  if (!visible.length) {
    return (
      <EmptyShelf
        title={`No ${label.toLowerCase()} on this shelf.`}
        body="Turn on another plan, or switch who's watching."
      />
    );
  }
  const rows = genreRows(visible);
  return (
    <main className="pb-16">
      <header className="page-pad pt-8">
        <h1 className="font-display text-5xl text-fg">{label}</h1>
      </header>
      {rows.map((row) => (
        <Row key={row.label} label={row.label} titles={row.items} />
      ))}
    </main>
  );
}

export function ListScreen() {
  const visible = useVisible();
  const profile = useActiveProfile();
  const saved = profile ? visible.filter((title) => profile.list.includes(title.id)) : [];
  if (!saved.length) {
    return (
      <EmptyShelf
        title="Your list is empty."
        body="Add one from the shelf."
      />
    );
  }
  return (
    <main className="page-pad pb-16 pt-8">
      <h1 className="font-display text-5xl text-fg">My list</h1>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {saved.map((title) => (
          <PosterCard key={title.id} title={title} fill />
        ))}
      </div>
    </main>
  );
}

export function TitleScreen({ titleId }: { titleId: string }) {
  const title = titleById(titleId);
  const visible = useVisible();
  const profile = useActiveProfile();
  const toggle = useLibrary((state) => state.toggleList);
  const mark = useLibrary((state) => state.markOpened);
  if (!title) {
    return (
      <EmptyShelf title="That title is not here." body="Go back and pick another." />
    );
  }
  const service = serviceById(title.service);
  const onPlan = visible.some((item) => item.id === title.id);
  const saved = Boolean(profile?.list.includes(title.id));
  const more = relatedTitles(title, visible.length ? visible : [title]);

  return (
    <main>
      <section className="hero">
        <img src={heroSrc(title)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="hero-scrim absolute inset-0" />
        <div className="hero-copy page-pad">
          <Link to="/" data-focus className="mb-6 w-fit text-sm text-muted hover:text-fg">
            Back to the shelf
          </Link>
          <p className="text-sm font-medium tracking-widest text-accent uppercase">{service.name}</p>
          <h1 className="mt-3 font-display text-5xl leading-none text-fg md:text-7xl">{title.name}</h1>
          <p className="mt-4 flex flex-wrap gap-2 text-sm text-muted">
            <span className="rounded border border-line px-1.5 py-0.5">{title.rating}</span>
            <span>{title.year}</span>
            <span>{title.length}</span>
            <span>{title.kind === "movie" ? "Movie" : "Series"}</span>
            <span>{title.genres.join(" · ")}</span>
          </p>
          <p className="mt-4 max-w-xl text-lg text-fg">{title.blurb}</p>
          {!onPlan ? (
            <p className="mt-4 max-w-xl text-sm text-accent">Turn on {service.name} to see this here.</p>
          ) : null}
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              data-focus
              className="btn btn-primary"
              href={watchUrl(title)}
              target="_blank"
              rel="noreferrer"
              onClick={() => mark(title.id)}
            >
              <Play className="size-4" aria-hidden="true" />
              Play on {service.name}
            </a>
            <button type="button" data-focus className="btn btn-ghost" onClick={() => toggle(title.id)}>
              <ListIcon saved={saved} />
              {saved ? "On my list" : "My list"}
            </button>
            <a data-focus className="btn btn-line" href={service.signin} target="_blank" rel="noreferrer">
              Sign in to {service.name}
            </a>
          </div>
        </div>
      </section>
      {more.length ? <Row label="More on your shelf" titles={more} /> : null}
      <div className="h-16" />
    </main>
  );
}
