import type { ReactNode } from "react";

export function SnowflakeMark({
  size = "md",
  tone = "red",
}: {
  size?: "sm" | "md" | "lg";
  tone?: "red" | "green" | "cream";
}) {
  return (
    <span className={`snowflake-mark snowflake-mark-${size} snowflake-mark-${tone}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" role="img">
        <path d="M24 7v34M9.3 15.5l29.4 17M9.3 32.5l29.4-17M19 11l5 4.5 5-4.5M19 37l5-4.5 5 4.5M12.5 20.5l6.3-2.2-1.3-6.5M35.5 27.5l-6.3 2.2 1.3 6.5M12.5 27.5l6.3 2.2-1.3 6.5M35.5 20.5l-6.3-2.2 1.3-6.5" />
      </svg>
    </span>
  );
}

export function GiftMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`gift-mark ${compact ? "gift-mark-compact" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 76 76" role="img">
        <path className="gift-box" d="M13 31h50v34H13z" />
        <path className="gift-lid" d="M9 23h58v12H9z" />
        <path className="gift-ribbon" d="M34 23h8v42h-8z" />
        <path className="gift-bow" d="M38 23c-9 0-17-2-17-8 0-4 3-7 7-7 6 0 10 8 10 15Zm0 0c9 0 17-2 17-8 0-4-3-7-7-7-6 0-10 8-10 15Z" />
      </svg>
    </span>
  );
}

export function SecretSeal() {
  return (
    <span className="secret-seal" aria-hidden="true">
      <svg viewBox="0 0 40 40" role="img">
        <circle cx="20" cy="15" r="5" />
        <path d="M20 20v9M16 29h8" />
        <circle cx="20" cy="20" r="17" />
      </svg>
    </span>
  );
}

export function BrandLockup({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand-lockup ${compact ? "brand-lockup-compact" : ""}`}>
      <SnowflakeMark size={compact ? "sm" : "md"} tone="cream" />
      <div>
        <span className="brand-name">Тайный Санта</span>
      </div>
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow">
      <span className="eyebrow-line" aria-hidden="true" />
      <span>{children}</span>
      <span className="eyebrow-line" aria-hidden="true" />
    </div>
  );
}
