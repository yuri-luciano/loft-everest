import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Bot, FileText, Sparkles } from "lucide-react";

export function AiAuditScanningModal({
  open,
  title = "Analisando sua meta com IA",
  subtitle = "O robô está lendo o papel e conferindo se a meta está no padrão SMART…",
}: {
  open: boolean;
  title?: string;
  subtitle?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="gap-0 overflow-hidden border-0 bg-transparent p-0 shadow-none sm:max-w-md [&>button]:hidden"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div className="relative overflow-hidden rounded-3xl border border-white/35 bg-white/85 p-8 shadow-[0_30px_80px_-20px_rgba(195,83,40,0.45)] backdrop-blur-xl">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full opacity-40 blur-3xl"
            style={{ background: "var(--gradient-warm)" }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full opacity-30 blur-3xl"
            style={{ background: "var(--gradient-primary)" }}
          />

          <div className="relative flex flex-col items-center text-center">
            <div className="relative mb-6 h-40 w-44">
              {/* Paper */}
              <div className="absolute bottom-2 left-1/2 w-28 -translate-x-1/2 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-3 shadow-lg">
                <div className="mb-2 h-2 w-16 rounded bg-slate-200" />
                <div className="mb-1.5 h-1.5 w-full rounded bg-slate-100" />
                <div className="mb-1.5 h-1.5 w-[85%] rounded bg-slate-100" />
                <div className="mb-1.5 h-1.5 w-[70%] rounded bg-slate-100" />
                <div className="h-1.5 w-[90%] rounded bg-slate-100" />
                <FileText className="absolute bottom-2 right-2 h-4 w-4 text-slate-300" />
                {/* Scan beam */}
                <div className="pointer-events-none absolute inset-x-1 top-0 h-8 animate-[scan_1.6s_ease-in-out_infinite] bg-gradient-to-b from-accent/0 via-accent/35 to-accent/0" />
              </div>

              {/* Robot */}
              <div className="absolute left-1/2 top-0 -translate-x-1/2 animate-[bob_1.8s_ease-in-out_infinite]">
                <div
                  className="relative grid h-16 w-16 place-items-center rounded-2xl text-white shadow-lg ring-2 ring-white/60"
                  style={{ background: "var(--gradient-warm)" }}
                >
                  <Bot className="h-8 w-8" />
                  <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-white text-accent shadow">
                    <Sparkles className="h-3 w-3 animate-pulse" />
                  </span>
                </div>
                {/* Antenna */}
                <div className="mx-auto mt-0.5 h-2 w-0.5 bg-accent/60" />
                <div className="mx-auto h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
              </div>
            </div>

            <DialogTitle className="text-xl font-black tracking-tight text-foreground">
              {title}
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {subtitle}
            </DialogDescription>

            <div className="mt-5 flex items-center gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-2 w-2 rounded-full bg-accent"
                  style={{
                    animation: `pulse-dot 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <style>{`
          @keyframes scan {
            0% { transform: translateY(0); opacity: 0.2; }
            50% { transform: translateY(72px); opacity: 1; }
            100% { transform: translateY(0); opacity: 0.2; }
          }
          @keyframes bob {
            0%, 100% { transform: translateX(-50%) translateY(0); }
            50% { transform: translateX(-50%) translateY(6px); }
          }
          @keyframes pulse-dot {
            0%, 100% { opacity: 0.3; transform: scale(0.85); }
            50% { opacity: 1; transform: scale(1.15); }
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}
