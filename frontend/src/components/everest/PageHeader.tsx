import type { ReactNode } from "react";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
      <div className="min-w-0">
        <h1
          className="truncate text-3xl font-black tracking-tight text-white md:text-4xl"
          style={{ textShadow: "0 2px 12px rgba(0,0,0,0.55), 0 1px 2px rgba(0,0,0,0.6)" }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className="mt-1.5 text-sm font-medium text-white/90 md:text-base"
            style={{ textShadow: "0 1px 8px rgba(0,0,0,0.55)" }}
          >
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}

export function StatCard({
  label,
  value,
  hint,
  accent = "primary",
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  accent?: "primary" | "warm" | "muted" | "danger";
  icon?: ReactNode;
}) {
  const accents: Record<string, string> = {
    primary: "var(--gradient-primary)",
    warm: "var(--gradient-warm)",
    muted: "linear-gradient(135deg, #64748b, #94a3b8)",
    danger: "linear-gradient(135deg, #ef4444, #f97316)",
  };
  return (
    <div
      className="group relative overflow-hidden rounded-2xl border border-white/40 bg-white/80 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/70 hover:shadow-[var(--shadow-glow)]"
    >
      {/* top accent bar */}
      <div
        className="absolute inset-x-0 top-0 h-1 opacity-90"
        style={{ background: accents[accent] }}
      />
      {/* corner glow */}
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full opacity-30 blur-2xl transition-opacity duration-300 group-hover:opacity-60"
        style={{ background: accents[accent] }}
      />
      {/* shine sweep */}
      <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-all duration-700 group-hover:translate-x-full group-hover:opacity-100" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {label}
          </div>
          <div
            className="mt-2 bg-clip-text text-3xl font-black tracking-tight text-transparent md:text-4xl"
            style={{ backgroundImage: accents[accent] }}
          >
            {value}
          </div>
          {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
        </div>
        {icon && (
          <div
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow-lg ring-1 ring-white/40 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
            style={{ background: accents[accent] }}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}