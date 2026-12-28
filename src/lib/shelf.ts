import { GENRE_ORDER, isFamily, SERVICES, type Title } from "@/data/catalog";
import type { Profile } from "@/lib/library";

export type ShelfRow = { label: string; items: Title[] };

export function featuredTitles(visible: Title[]) {
  const heroes = visible.filter((title) => title.hero);
  return heroes.length > 0 ? heroes : visible.slice(0, 1);
}

export function homeRows(visible: Title[], profile: Profile): ShelfRow[] {
  const byId = new Map(visible.map((title) => [title.id, title]));
  const rows: ShelfRow[] = [];
  const jump = profile.opened.map((item) => byId.get(item.id)).filter((title): title is Title => Boolean(title));
  if (jump.length) rows.push({ label: "Jump back in", items: jump });
  const mine = profile.list.map((id) => byId.get(id)).filter((title): title is Title => Boolean(title));
  if (mine.length) rows.push({ label: "My list", items: mine });
  if (!profile.familyOnly) {
    const family = visible.filter((title) => isFamily(title));
    if (family.length) rows.push({ label: "Family night", items: family });
  }
  const movies = visible.filter((title) => title.kind === "movie");
  const series = visible.filter((title) => title.kind === "series");
  if (movies.length) rows.push({ label: "Movies", items: movies });
  if (series.length) rows.push({ label: "Series", items: series });
  for (const service of SERVICES) {
    const items = visible.filter((title) => title.service === service.id);
    if (items.length) rows.push({ label: `On ${service.name}`, items });
  }
  return rows;
}

export function genreRows(visible: Title[]): ShelfRow[] {
  return GENRE_ORDER.flatMap((genre) => {
    const items = visible.filter((title) => title.genres.includes(genre));
    return items.length ? [{ label: genre, items }] : [];
  });
}

export function relatedTitles(title: Title, visible: Title[]) {
  const same = visible.filter((item) => item.id !== title.id && (item.service === title.service || item.genres.some((genre) => title.genres.includes(genre))));
  return same.slice(0, 14);
}
