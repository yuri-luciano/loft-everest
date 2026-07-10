import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { EverestBackdrop } from "@/components/everest/EverestBackdrop";
import { Button } from "@/components/ui/button";
import { getProfile } from "@/lib/everest/storage";
import { ArrowRight, Sparkles, Target, TrendingUp } from "lucide-react";
import loftLogo from "@/assets/loft-logo.png.asset.json";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const navigate = useNavigate();
  const [hasProfile, setHasProfile] = useState(false);
  useEffect(() => setHasProfile(!!getProfile()), []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b1728] text-white">
      <EverestBackdrop scene="hero" overlay="dark" />

      {/* Top nav */}
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <img src={loftLogo.url} alt="Loft" className="h-11 w-11 object-contain" />
          <div>
            <div className="text-base font-bold tracking-tight">Loft Everest</div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/60">Performance</div>
          </div>
        </div>
        <div className="hidden gap-6 text-sm text-white/70 md:flex">
          <span>Metas SMART</span>
          <span>PDI</span>
          <span>Feedbacks</span>
          <span>Dashboards</span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="bg-white/10 text-white backdrop-blur hover:bg-white/20"
          onClick={() => navigate({ to: hasProfile ? "/app" : "/onboarding" })}
        >
          {hasProfile ? "Entrar" : "Iniciar escalada"} <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </nav>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-8 pb-24 md:pt-16">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Ciclo Everest · Loft
          </div>
          <h1 className="text-4xl font-black leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
            Transforme metas em{" "}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: "var(--gradient-hero)" }}
            >
              desempenho real
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-white/70 whitespace-pre-line md:text-xl">
            Um sistema simples, inteligente e visual para acompanhar o seu Everest.{"\n"}
            Cadastre, analise e evolua suas metas com a lógica SMART.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              className="rounded-full px-6 shadow-[var(--shadow-warm)]"
              style={{ background: "var(--gradient-warm)" }}
              onClick={() => navigate({ to: hasProfile ? "/app" : "/onboarding" })}
            >
              {hasProfile ? "Continuar escalada" : "Começar agora"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Link
              to="/app/auditor"
              className="rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium backdrop-blur transition hover:bg-white/10"
            >
              Ver auditor de metas
            </Link>
          </div>
        </div>

        {/* Feature cards */}
        <div className="mt-24 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              icon: Target,
              title: "Metas SMART",
              desc: "Análise automática de clareza, mensurabilidade e prazo de cada meta.",
            },
            {
              icon: TrendingUp,
              title: "Progresso visual",
              desc: "Atualizações, alertas de risco e dashboards em tempo real.",
            },
            {
              icon: Sparkles,
              title: "Pronto para IA",
              desc: "Preparado para integração futura com Gemini para insights.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md transition hover:bg-white/[0.07]"
            >
              <div
                className="mb-4 grid h-10 w-10 place-items-center rounded-xl"
                style={{ background: "var(--gradient-primary)" }}
              >
                <f.icon className="h-5 w-5" />
              </div>
              <div className="text-lg font-bold">{f.title}</div>
              <div className="mt-1 text-sm text-white/70">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
