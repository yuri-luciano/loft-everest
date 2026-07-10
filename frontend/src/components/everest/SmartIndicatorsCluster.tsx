import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function SmartBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold",
        ok ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-600",
      )}
      title={label}
    >
      {label}
    </span>
  );
}

export function criticityTone(c?: string) {
  if (!c) return "border-slate-300 bg-slate-50 text-slate-600";
  if (c.startsWith("Baixa")) return "border-emerald-300 bg-emerald-50 text-emerald-700";
  if (c.startsWith("Média")) return "border-amber-300 bg-amber-50 text-amber-700";
  return "border-rose-300 bg-rose-50 text-rose-700";
}

export function SmartIndicatorsCluster({
  score,
  verdicts,
  criticity,
}: {
  score: number | null;
  verdicts: { S: boolean; M: boolean; A: boolean; R: boolean; T: boolean };
  criticity?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-col gap-1.5 rounded-xl border border-accent/20",
        "bg-gradient-to-br from-orange-50/95 via-amber-50/80 to-white/90",
        "px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_16px_-4px_rgba(195,83,40,0.22)]",
        "ring-1 ring-accent/10",
      )}
      title="Indicadores SMART"
    >
      <div className="text-[9px] font-bold uppercase tracking-widest text-accent/80">SMART</div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="text-lg font-black leading-none text-accent">{score ?? "?"}%</div>
        <div className="flex gap-1">
          {(["S", "M", "A", "R", "T"] as const).map((letter) => (
            <SmartBadge key={letter} ok={verdicts[letter]} label={letter} />
          ))}
        </div>
        {criticity && (
          <Badge variant="outline" className={criticityTone(criticity)}>
            {criticity.split(" ")[0]}
          </Badge>
        )}
      </div>
    </div>
  );
}
