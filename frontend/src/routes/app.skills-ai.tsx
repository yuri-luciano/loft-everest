import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, StatCard } from "@/components/everest/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { DEFAULT_AI_CONFIG } from "@/lib/everest/ai-config/defaults";
import { resetAiConfig, saveAiConfig, useAiConfig } from "@/lib/everest/ai-config/storage";
import type { AiAuditorConfig, AiCriterionRule } from "@/lib/everest/ai-config/types";
import { buildAuditorSystemPrompt } from "@/lib/everest/auditor/prompt";
import { getGeminiAuditorStatus } from "@/lib/everest/auditor/analyze-goal.server";
import {
  BrainCircuit,
  RotateCcw,
  Save,
  Sparkles,
  Target,
  Wand2,
  FileJson,
  ListChecks,
  Gauge,
  Link2,
} from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";

export const Route = createFileRoute("/app/skills-ai")({
  component: SkillsAiPage,
});

const LETTER_COLORS: Record<string, string> = {
  S: "from-orange-500 to-amber-500",
  M: "from-teal-500 to-emerald-500",
  A: "from-sky-500 to-blue-500",
  R: "from-violet-500 to-purple-500",
  T: "from-rose-500 to-pink-500",
};

function SkillsAiPage() {
  const saved = useAiConfig();
  const [draft, setDraft] = useState<AiAuditorConfig>(saved);
  const [geminiStatus, setGeminiStatus] = useState<{ configured: boolean; model: string } | null>(null);

  useEffect(() => {
    setDraft(saved);
  }, [saved]);

  useEffect(() => {
    void getGeminiAuditorStatus().then(setGeminiStatus);
  }, []);

  const previewPrompt = useMemo(() => buildAuditorSystemPrompt(draft), [draft]);
  const isDirty = JSON.stringify(draft) !== JSON.stringify(saved);

  const updateCriterion = (index: number, patch: Partial<AiCriterionRule>) => {
    setDraft((prev) => ({
      ...prev,
      criteria: prev.criteria.map((c, i) => (i === index ? { ...c, ...patch } : c)),
    }));
  };

  const handleSave = () => {
    saveAiConfig(draft);
    toast.success("Regras da IA atualizadas. Novas análises usarão estes critérios.");
  };

  const handleReset = () => {
    if (!confirm("Restaurar todos os critérios e prompts para o padrão original?")) return;
    resetAiConfig();
    setDraft(DEFAULT_AI_CONFIG);
    toast.success("Configuração restaurada para o padrão.");
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Skills AI"
        subtitle="Configure os critérios, prompts e regras que a IA usa para auditar metas SMART."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Restaurar padrão
            </Button>
            <Button onClick={handleSave} disabled={!isDirty} style={{ background: "var(--gradient-warm)" }}>
              <Save className="mr-2 h-4 w-4" />
              Salvar alterações
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          label="Modelo Gemini"
          value={draft.geminiModel}
          icon={<BrainCircuit className="h-5 w-5" />}
          accent="primary"
        />
        <StatCard
          label="API configurada"
          value={geminiStatus?.configured ? "Sim" : "Fallback local"}
          icon={<Sparkles className="h-5 w-5" />}
          accent={geminiStatus?.configured ? "primary" : "warm"}
        />
        <StatCard label="Critérios SMART" value={draft.criteria.length} icon={<Target className="h-5 w-5" />} accent="warm" />
        <StatCard
          label="Última atualização"
          value={new Date(draft.updatedAt).toLocaleDateString("pt-BR")}
          icon={<Wand2 className="h-5 w-5" />}
          accent="warm"
        />
      </div>

      <div className="group relative overflow-hidden rounded-2xl border border-white/50 bg-white/90 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1" style={{ background: "var(--gradient-warm)" }} />
        <div className="relative flex flex-wrap items-start gap-3">
          <div
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white shadow-md"
            style={{ background: "linear-gradient(135deg, #6B1E2E, #A84A5A)" }}
          >
            <Wand2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-bold">Como funciona</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              As alterações salvas aqui são enviadas automaticamente em cada análise SMART (Gemini ou regras locais de
              fallback). Edite com clareza: cada critério vale <strong>{draft.pointsPerCriterion} pontos</strong> (máx.{" "}
              {draft.pointsPerCriterion * 5}%).
            </p>
            {isDirty && (
              <Badge className="mt-2 bg-amber-100 text-amber-800 hover:bg-amber-100">
                Alterações não salvas
              </Badge>
            )}
          </div>
        </div>
      </div>

      <Tabs defaultValue="criteria" className="space-y-6">
        <TabsList className="flex h-auto w-full flex-wrap gap-1.5 rounded-2xl border border-white/50 bg-white/85 p-1.5 shadow-[var(--shadow-soft)] backdrop-blur-xl">
          {(
            [
              ["criteria", "Critérios SMART", Target],
              ["scoring", "Pontuação", Gauge],
              ["impact", "Tipos de impacto", Link2],
              ["fallback", "Regras offline", ListChecks],
              ["output", "Saída JSON", FileJson],
              ["preview", "Preview do prompt", Sparkles],
            ] as const
          ).map(([value, label, Icon]) => (
            <TabsTrigger
              key={value}
              value={value}
              className="flex-1 gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-orange-50/80 hover:text-accent data-[state=active]:bg-[linear-gradient(135deg,#c35328_0%,#fd7e49_100%)] data-[state=active]:text-white data-[state=active]:shadow-md"
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="criteria" className="space-y-4">
          <SectionCard title="Persona da IA" icon={<BrainCircuit className="h-4 w-4" />}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Título da persona">
                <Input
                  value={draft.personaTitle}
                  onChange={(e) => setDraft((p) => ({ ...p, personaTitle: e.target.value }))}
                />
              </Field>
              <Field label="Contexto da empresa">
                <Textarea
                  rows={3}
                  value={draft.personaDescription}
                  onChange={(e) => setDraft((p) => ({ ...p, personaDescription: e.target.value }))}
                />
              </Field>
            </div>
          </SectionCard>

          {draft.criteria.map((c, i) => (
            <SectionCard
              key={c.key}
              title={`${c.key} — ${c.title}`}
              accent={LETTER_COLORS[c.key]}
              icon={<span className="text-sm font-black">{c.key}</span>}
            >
              <div className="grid gap-4">
                <Field label="Título do critério">
                  <Input value={c.title} onChange={(e) => updateCriterion(i, { title: e.target.value })} />
                </Field>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label='Regra para "Sim"'>
                    <Textarea
                      rows={3}
                      value={c.simRule}
                      onChange={(e) => updateCriterion(i, { simRule: e.target.value })}
                      className="border-emerald-200/80 bg-emerald-50/40"
                    />
                  </Field>
                  <Field label='Regra para "Não"'>
                    <Textarea
                      rows={3}
                      value={c.naoRule}
                      onChange={(e) => updateCriterion(i, { naoRule: e.target.value })}
                      className="border-rose-200/80 bg-rose-50/40"
                    />
                  </Field>
                </div>
                <Field label="Orientação ao usuário (gaps SMART)">
                  <Textarea
                    rows={2}
                    value={c.userGuide}
                    onChange={(e) => updateCriterion(i, { userGuide: e.target.value })}
                  />
                </Field>
              </div>
            </SectionCard>
          ))}
        </TabsContent>

        <TabsContent value="scoring" className="space-y-4">
          <SectionCard title="Pontuação e sugestões" icon={<Gauge className="h-4 w-4" />}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Pontos por critério">
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={draft.pointsPerCriterion}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, pointsPerCriterion: Number(e.target.value) || 20 }))
                  }
                />
              </Field>
              <Field label="Sugestão quando 100% SMART">
                <Input
                  value={draft.perfectSuggestion}
                  onChange={(e) => setDraft((p) => ({ ...p, perfectSuggestion: e.target.value }))}
                />
              </Field>
              <Field label="Template de reescrita">
                <Textarea
                  rows={2}
                  value={draft.rewriteHint}
                  onChange={(e) => setDraft((p) => ({ ...p, rewriteHint: e.target.value }))}
                />
              </Field>
              <Field label="Regra quando R = Não">
                <Textarea
                  rows={2}
                  value={draft.rNaoHint}
                  onChange={(e) => setDraft((p) => ({ ...p, rNaoHint: e.target.value }))}
                />
              </Field>
            </div>
          </SectionCard>

          <SectionCard title="Faixas de criticidade" icon={<Target className="h-4 w-4" />}>
            <div className="space-y-4">
              {draft.criticityBands.map((band, i) => (
                <div key={band.label} className="grid gap-3 rounded-xl border border-border/50 bg-white/80 p-4 md:grid-cols-3">
                  <Field label="Mínimo %">
                    <Input
                      type="number"
                      value={band.minPercent}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          criticityBands: p.criticityBands.map((b, j) =>
                            j === i ? { ...b, minPercent: Number(e.target.value) || 0 } : b,
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="Rótulo">
                    <Input
                      value={band.label}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          criticityBands: p.criticityBands.map((b, j) =>
                            j === i ? { ...b, label: e.target.value as typeof b.label } : b,
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="Insight executivo">
                    <Textarea
                      rows={2}
                      value={band.executiveInsight}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          criticityBands: p.criticityBands.map((b, j) =>
                            j === i ? { ...b, executiveInsight: e.target.value } : b,
                          ),
                        }))
                      }
                    />
                  </Field>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Modelo Gemini" icon={<Sparkles className="h-4 w-4" />}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Modelo">
                <Input
                  value={draft.geminiModel}
                  onChange={(e) => setDraft((p) => ({ ...p, geminiModel: e.target.value }))}
                />
              </Field>
              <Field label="Temperatura (0–1)">
                <Input
                  type="number"
                  min={0}
                  max={1}
                  step={0.1}
                  value={draft.geminiTemperature}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, geminiTemperature: Number(e.target.value) || 0.2 }))
                  }
                />
              </Field>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="impact" className="space-y-4">
          {draft.impactTypes.map((impact, i) => (
            <SectionCard key={impact.type} title={`Impacto: ${impact.type}`} icon={<Link2 className="h-4 w-4" />}>
              <div className="grid gap-4">
                <Field label="Descrição">
                  <Textarea
                    rows={2}
                    value={impact.description}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        impactTypes: p.impactTypes.map((t, j) =>
                          j === i ? { ...t, description: e.target.value } : t,
                        ),
                      }))
                    }
                  />
                </Field>
                <Field label="Palavras-chave (fallback, separadas por vírgula)">
                  <Input
                    value={impact.keywords}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        impactTypes: p.impactTypes.map((t, j) =>
                          j === i ? { ...t, keywords: e.target.value } : t,
                        ),
                      }))
                    }
                  />
                </Field>
              </div>
            </SectionCard>
          ))}
        </TabsContent>

        <TabsContent value="fallback" className="space-y-4">
          <SectionCard
            title="Regras locais (quando Gemini indisponível)"
            icon={<ListChecks className="h-4 w-4" />}
          >
            <p className="mb-4 text-sm text-muted-foreground">
              Estas regras alimentam o auditor offline. Use listas separadas por vírgula para verbos, padrões vagos e
              palavras-chave.
            </p>
            <div className="grid gap-4">
              <Field label="Verbos de ação aceitos">
                <Textarea
                  rows={2}
                  value={draft.fallback.actionVerbs}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, fallback: { ...p.fallback, actionVerbs: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Padrões vagos (regex, separados por vírgula)">
                <Textarea
                  rows={2}
                  value={draft.fallback.vaguePatterns}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, fallback: { ...p.fallback, vaguePatterns: e.target.value } }))
                  }
                />
              </Field>
              <div className="grid gap-4 md:grid-cols-3">
                <Field label="Keywords — impacto direto">
                  <Input
                    value={draft.fallback.relevanceDirectKeywords}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        fallback: { ...p.fallback, relevanceDirectKeywords: e.target.value },
                      }))
                    }
                  />
                </Field>
                <Field label="Keywords — habilitadora">
                  <Input
                    value={draft.fallback.relevanceEnablerKeywords}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        fallback: { ...p.fallback, relevanceEnablerKeywords: e.target.value },
                      }))
                    }
                  />
                </Field>
                <Field label="Keywords — eficiência">
                  <Input
                    value={draft.fallback.relevanceEfficiencyKeywords}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        fallback: { ...p.fallback, relevanceEfficiencyKeywords: e.target.value },
                      }))
                    }
                  />
                </Field>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <Field label="Mín. tasks significativas (A)">
                  <Input
                    type="number"
                    value={draft.fallback.minMeaningfulTasks}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        fallback: {
                          ...p.fallback,
                          minMeaningfulTasks: Number(e.target.value) || 2,
                        },
                      }))
                    }
                  />
                </Field>
                <Field label="Peso máx. júnior">
                  <Input
                    type="number"
                    value={draft.fallback.juniorOverreachWeight}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        fallback: {
                          ...p.fallback,
                          juniorOverreachWeight: Number(e.target.value) || 3,
                        },
                      }))
                    }
                  />
                </Field>
                <Field label="Tamanho mín. do nome (S)">
                  <Input
                    type="number"
                    value={draft.fallback.minNameLength}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        fallback: {
                          ...p.fallback,
                          minNameLength: Number(e.target.value) || 12,
                        },
                      }))
                    }
                  />
                </Field>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="output">
          <SectionCard title="Schema JSON esperado da IA" icon={<FileJson className="h-4 w-4" />}>
            <Textarea
              rows={18}
              className="font-mono text-xs"
              value={draft.outputJsonSchema}
              onChange={(e) => setDraft((p) => ({ ...p, outputJsonSchema: e.target.value }))}
            />
          </SectionCard>
        </TabsContent>

        <TabsContent value="preview">
          <SectionCard title="Prompt de sistema montado (preview)" icon={<Sparkles className="h-4 w-4" />}>
            <p className="mb-3 text-sm text-muted-foreground">
              Visualização do prompt enviado ao Gemini com as regras atuais do rascunho.
            </p>
            <pre className="max-h-[600px] overflow-auto rounded-xl border border-border/60 bg-slate-950 p-5 text-xs leading-relaxed text-emerald-100">
              {previewPrompt}
            </pre>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SectionCard({
  title,
  children,
  icon,
  accent,
}: {
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/50 bg-white/90 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1"
        style={{
          background: accent
            ? `linear-gradient(90deg, var(--tw-gradient-stops))`
            : "var(--gradient-warm)",
        }}
      />
      {accent && (
        <div className={`pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${accent} opacity-20 blur-2xl`} />
      )}
      <div className="relative mb-4 flex items-center gap-2">
        {icon && (
          <div
            className={`grid h-8 w-8 place-items-center rounded-xl text-white shadow-md ${accent ? `bg-gradient-to-br ${accent}` : ""}`}
            style={!accent ? { background: "var(--gradient-warm)" } : undefined}
          >
            {icon}
          </div>
        )}
        <h3 className="text-sm font-bold tracking-tight">{title}</h3>
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}
