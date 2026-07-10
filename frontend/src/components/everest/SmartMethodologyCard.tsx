import { Sparkles, Smile } from "lucide-react";

const PILLARS = [
  {
    letter: "S",
    title: "Específica",
    desc: "Deixa claro o quê, para quem e em qual escopo — sem metas vagas.",
  },
  {
    letter: "M",
    title: "Mensurável",
    desc: "Tem KPI, número ou entregas que permitem medir progresso.",
  },
  {
    letter: "A",
    title: "Atingível",
    desc: "É desafiadora, mas possível com plano de ações e recursos.",
  },
  {
    letter: "R",
    title: "Relevante",
    desc: "Conecta-se a uma meta global da Loft e gera impacto real.",
  },
  {
    letter: "T",
    title: "Temporal",
    desc: "Possui prazo definido para início, marcos ou conclusão.",
  },
] as const;

const SCORE_BANDS = [
  { range: "90–100%", label: "Excelente", tone: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  { range: "75–89%", label: "Boa", tone: "bg-teal-100 text-teal-800 border-teal-200" },
  { range: "50–74%", label: "Média", tone: "bg-amber-100 text-amber-800 border-amber-200" },
  { range: "0–49%", label: "Fraca", tone: "bg-rose-100 text-rose-800 border-rose-200" },
];

export function SmartMethodologyCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/40 bg-white/85 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl">
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-30 blur-3xl"
        style={{ background: "var(--gradient-warm)" }}
      />
      <div className="relative">
        <div className="mb-4 flex items-start gap-3">
          <div
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow-md"
            style={{ background: "var(--gradient-warm)" }}
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">Metodologia SMART</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Framework usado para garantir metas claras, mensuráveis e alinhadas à estratégia.
              Cada letra vale <strong>20 pontos</strong>; a soma forma sua aderência SMART (0–100%).
            </p>
          </div>
        </div>

        <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/90 to-teal-50/60 p-4 shadow-sm">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-600 ring-2 ring-emerald-200/60">
            <Smile className="h-5 w-5" strokeWidth={2.25} />
          </div>
          <div className="space-y-1 text-sm leading-relaxed text-emerald-900/90">
            <p className="font-semibold">Mas não se assuste, é super simples!</p>
            <p>
              Basta criar uma nova meta que a IA analisa e te avisa se já está dentro do padrão SMART ou se precisa ajustar algo.
            </p>
            <p className="text-xs text-emerald-800/80">
              O uso da IA é somente para auxiliar e pode cometer erros, sempre confira as sugestões e use somente se estiver de acordo com os objetivos reais.
            </p>
          </div>
        </div>

        <div className="mb-5 grid gap-2 sm:grid-cols-5">
          {PILLARS.map(({ letter, title, desc }) => (
            <div
              key={letter}
              className="rounded-xl border border-border/60 bg-white/90 p-3 text-center shadow-sm"
            >
              <div
                className="mx-auto mb-2 grid h-9 w-9 place-items-center rounded-lg text-sm font-black text-white"
                style={{ background: "var(--gradient-warm)" }}
              >
                {letter}
              </div>
              <div className="text-xs font-bold">{title}</div>
              <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-accent/20 bg-accent/5 p-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-accent">Como interpretar a pontuação</div>
          <div className="flex flex-wrap gap-2">
            {SCORE_BANDS.map(({ range, label, tone }) => (
              <span
                key={range}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${tone}`}
              >
                <span className="font-black">{range}</span>
                {label}
              </span>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Verde = critério atende · Vermelho = precisa ajuste. Clique em uma meta para ver diagnóstico e sugestões da IA.
          </p>
        </div>
      </div>
    </div>
  );
}
