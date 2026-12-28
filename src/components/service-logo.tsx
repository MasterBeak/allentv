import type { ReactNode } from "react";
import { serviceById, type ServiceId } from "@/data/catalog";
import { cn } from "@/lib/cn";

export function ServiceLogo({ id, className }: { id: ServiceId; className?: string }) {
  const service = serviceById(id);
  return (
    <span className={cn("service-logo", `logo-${id}`, className)} role="img" aria-label={service.name}>
      <svg viewBox="0 0 64 64" className="size-full" aria-hidden="true">
        {glyph[id]}
      </svg>
    </span>
  );
}

const word = {
  fontFamily: "Outfit, sans-serif",
  fill: "currentColor",
  textAnchor: "middle" as const,
};

const glyph: Record<ServiceId, ReactNode> = {
  netflix: (
    <>
      <path fill="currentColor" d="M13 54V10h9.2L42 41.6V10H51v44h-9.2L22 22.4V54H13z" />
      <path fill="#9d0612" d="M22.2 22.2 33.2 37.6 27.4 44.2 18.4 29.2z" />
    </>
  ),
  disney: (
    <>
      <text x="32" y="30" {...word} fontFamily="Fraunces, Georgia, serif" fontSize="13" fontStyle="italic" fontWeight="560">
        Disney
      </text>
      <text x="32" y="48" {...word} fontSize="16" fontWeight="650">
        +
      </text>
    </>
  ),
  hulu: (
    <text x="32" y="38" {...word} fontSize="18" fontWeight="800" letterSpacing="-0.8">
      hulu
    </text>
  ),
  max: (
    <text x="32" y="40" {...word} fontSize="24" fontWeight="800" letterSpacing="-1.4">
      max
    </text>
  ),
  prime: (
    <>
      <path fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" d="M12 34c8 13 32 13 42-6" />
      <path fill="currentColor" d="M47.2 22.8 56 28.2l-8.4 1.2z" />
    </>
  ),
  apple: (
    <text x="32" y="40" {...word} fontSize="22" fontWeight="620" letterSpacing="-1">
      tv+
    </text>
  ),
  peacock: (
    <>
      {[
        [-72, "#6d5efc"],
        [-43, "#2f9bff"],
        [-14, "#2fce73"],
        [14, "#f2c14e"],
        [43, "#ff8a2a"],
        [72, "#ff4b4b"],
      ].map(([angle, fill]) => (
        <ellipse key={String(angle)} cx="32" cy="15" rx="3.3" ry="12" fill={String(fill)} transform={`rotate(${angle} 32 44)`} />
      ))}
    </>
  ),
  paramount: (
    <>
      {[
        [14, 30],
        [20, 22],
        [28, 16],
        [36, 16],
        [44, 22],
        [50, 30],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.5" fill="currentColor" />
      ))}
      <path fill="currentColor" d="M32 24 54 52H10L32 24z" />
    </>
  ),
  crunchyroll: (
    <>
      <path fill="currentColor" d="M8 32c6-14 42-14 48 0-6 14-42 14-48 0z" />
      <circle cx="33" cy="32" r="6.5" fill="#f47521" />
      <circle cx="35" cy="32" r="2.6" fill="currentColor" />
    </>
  ),
};
