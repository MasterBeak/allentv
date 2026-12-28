import { useEffect } from "react";
import { useUi } from "@/lib/ui";

type Dir = "left" | "right" | "up" | "down";

function box(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    rect,
  };
}

function candidates() {
  return [...document.querySelectorAll<HTMLElement>("[data-focus]")].filter((el) => {
    if (el.getAttribute("aria-disabled") === "true") return false;
    if ((el as HTMLButtonElement).disabled) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

export function armFocus(el: HTMLElement | null | undefined) {
  if (!el) return;
  document.querySelectorAll(".remote-focus").forEach((node) => node.classList.remove("remote-focus"));
  el.classList.add("remote-focus");
  el.focus({ preventScroll: true });
}

function pick(from: HTMLElement, dir: Dir, all: HTMLElement[], relaxed = false) {
  const origin = box(from);
  let best: HTMLElement | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const el of all) {
    if (el === from) continue;
    const next = box(el);
    const dx = next.x - origin.x;
    const dy = next.y - origin.y;
    if (dir === "left" && dx >= -4) continue;
    if (dir === "right" && dx <= 4) continue;
    if (dir === "up" && dy >= -4) continue;
    if (dir === "down" && dy <= 4) continue;
    const primary = dir === "left" || dir === "right" ? Math.abs(dx) : Math.abs(dy);
    const secondary = dir === "left" || dir === "right" ? Math.abs(dy) : Math.abs(dx);
    if (!relaxed && secondary > Math.max(140, primary * 1.35)) continue;
    const score = primary + secondary * (relaxed ? 0.35 : 2.4);
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  return best;
}

function isBackKey(event: KeyboardEvent) {
  return (
    event.key === "Escape" ||
    event.key === "Backspace" ||
    event.key === "GoBack" ||
    event.key === "BrowserBack" ||
    event.keyCode === 461 ||
    event.keyCode === 10009
  );
}

export function useRemoteNav(enabled: boolean) {
  const searchOpen = useUi((state) => state.searchOpen);
  const closeSearch = useUi((state) => state.closeSearch);

  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if (isBackKey(event)) {
        if (typing && event.key !== "Escape") return;
        if (searchOpen) {
          event.preventDefault();
          closeSearch();
          return;
        }
        if (typing) return;
        if (window.location.pathname !== "/") {
          event.preventDefault();
          window.history.back();
        }
        return;
      }

      const dir =
        event.key === "ArrowLeft"
          ? "left"
          : event.key === "ArrowRight"
            ? "right"
            : event.key === "ArrowUp"
              ? "up"
              : event.key === "ArrowDown"
                ? "down"
                : null;
      if (!dir) return;
      if (typing && (dir === "left" || dir === "right")) return;

      const all = candidates();
      if (!all.length) return;
      const current =
        target && target.matches("[data-focus]")
          ? target
          : all.find((el) => el === document.activeElement) ?? null;
      if (!current) {
        event.preventDefault();
        const first = all[0];
        if (!first) return;
        armFocus(first);
        first.scrollIntoView({ block: "nearest" });
        return;
      }
      const next = pick(current, dir, all) ?? pick(current, dir, all, true);
      if (!next) return;
      event.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      armFocus(next);
      next.scrollIntoView({
        block: "nearest",
        inline: next.closest(".row-scroller") ? "center" : "nearest",
        behavior: reduce ? "auto" : "smooth",
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, searchOpen, closeSearch]);
}
