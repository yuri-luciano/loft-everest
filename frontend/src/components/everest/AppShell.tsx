import { Link, useRouterState, useNavigate, Outlet } from "@tanstack/react-router";
import {
  Home,
  Target,
  Network,
  Activity,
  MessageSquare,
  Sparkles,
  BarChart3,
  Shield,
  User,
  LogOut,
  Globe2,
  BrainCircuit,
} from "lucide-react";
import loftLogo from "@/assets/loft-logo.png.asset.json";
import { useEffect } from "react";
import { useProfile, clearAllData, seedDefaultGlobals } from "@/lib/everest/storage";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { EverestBackdrop, type EverestSceneKey } from "@/components/everest/EverestBackdrop";

function sceneForPath(path: string): EverestSceneKey {
  if (path.startsWith("/app/goals")) return "hero";
  if (path.startsWith("/app/tree")) return "twilight";
  if (path.startsWith("/app/updates") || path.startsWith("/app/feedbacks")) return "dawn";
  if (path.startsWith("/app/pdi")) return "basecamp";
  if (path.startsWith("/app/analytics")) return "twilight";
  if (path.startsWith("/app/admin")) return "twilight";
  if (path.startsWith("/app/auditor")) return "twilight";
  if (path.startsWith("/app/profile")) return "dawn";
  return "hero";
}

const nav = [
  { to: "/app", label: "Início", icon: Home, exact: true },
  { to: "/app/goals", label: "Minhas metas", icon: Target },
  { to: "/app/globals", label: "Metas globais", icon: Globe2 },
  { to: "/app/tree", label: "Árvore de metas", icon: Network },
  { to: "/app/updates", label: "Atualizações", icon: Activity },
  { to: "/app/feedbacks", label: "Feedbacks", icon: MessageSquare },
  { to: "/app/pdi", label: "PDI", icon: Sparkles },
  { to: "/app/analytics", label: "Dashboard", icon: BarChart3 },
  { to: "/app/auditor", label: "Auditor de Metas", icon: BrainCircuit },
  { to: "/app/admin", label: "Administração", icon: Shield },
  { to: "/app/profile", label: "Meu perfil", icon: User },
];

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]?.toUpperCase()).join("");
}

export function AppShell() {
  const profile = useProfile();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const scene = sceneForPath(pathname);

  useEffect(() => {
    if (!profile) navigate({ to: "/onboarding" });
  }, [profile, navigate]);

  useEffect(() => {
    if (profile) seedDefaultGlobals(profile.cycle);
  }, [profile]);

  if (!profile) return null;

  return (
    <div className="relative flex min-h-screen w-full text-foreground">
      <EverestBackdrop scene={scene} overlay="dark" fixed />

      <aside className="sticky top-0 z-10 hidden h-screen w-72 shrink-0 flex-col border-r border-white/10 bg-[#0b1728]/70 px-4 py-6 backdrop-blur-xl md:flex">
        <Link to="/app" className="mb-8 flex items-center gap-3 px-2">
          <img src={loftLogo.url} alt="Loft" className="h-11 w-11 object-contain" />
          <div>
            <div className="text-base font-bold tracking-tight text-white">Loft Everest</div>
            <div className="text-xs text-white/60">Performance</div>
          </div>
        </Link>

        <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.06] p-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
                {initials(profile.fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-white">{profile.fullName}</div>
              <div className="truncate text-xs text-white/60">{profile.role}</div>
            </div>
          </div>
          <div className="mt-2 text-[11px] uppercase tracking-wider text-white/60">
            Ciclo: <span className="font-semibold text-white">{profile.cycle}</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {nav.map((item) => {
            const active = item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(item.to + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-primary text-primary-foreground shadow-[var(--shadow-glow)]"
                    : "text-white/75 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", active ? "text-primary-foreground" : "text-white/60 group-hover:text-white")} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <Button
          variant="ghost"
          size="sm"
          className="mt-4 justify-start text-white/60 hover:bg-white/10 hover:text-red-300"
          onClick={() => {
            if (confirm("Sair e limpar todos os dados locais?")) {
              clearAllData();
              navigate({ to: "/" });
            }
          }}
        >
          <LogOut className="mr-2 h-4 w-4" /> Sair e limpar
        </Button>
      </aside>

      <main className="relative z-10 flex-1 min-w-0">
        <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}