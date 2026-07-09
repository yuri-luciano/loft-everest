import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { EverestBackdrop } from "@/components/everest/EverestBackdrop";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { getProfile, saveProfile } from "@/lib/everest/storage";
import type { Profile } from "@/lib/everest/types";
import { ArrowRight } from "lucide-react";
import loftLogo from "@/assets/loft-logo.png.asset.json";
import { toast } from "sonner";

export const Route = createFileRoute("/onboarding")({
  component: Onboarding,
});

const empty: Profile = {
  fullName: "",
  email: "",
  role: "",
  area: "",
  subArea: "",
  manager: "",
  team: "",
  unit: "Loft",
  cycle: "2026 H1",
  avatar: "",
  createdAt: new Date().toISOString(),
};

function Onboarding() {
  const navigate = useNavigate();
  const [form, setForm] = useState<Profile>(empty);
  const [isEdit, setIsEdit] = useState(false);

  useEffect(() => {
    const p = getProfile();
    if (p) { setForm(p); setIsEdit(true); }
  }, []);

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setForm((f) => ({ ...f, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName || !form.email) {
      toast.error("Nome e e-mail são obrigatórios");
      return;
    }
    saveProfile({ ...form, email: form.email.trim().toLowerCase() });
    toast.success(isEdit ? "Perfil atualizado" : "Bem-vindo(a) à sua escalada!");
    navigate({ to: "/app" });
  }

  return (
    <div className="relative min-h-screen overflow-hidden py-10 text-white">
      <EverestBackdrop scene="basecamp" overlay="dark" />

      <div className="relative z-10 mx-auto max-w-3xl px-4">
        <div className="mb-8 text-center">
          <img src={loftLogo.url} alt="Loft" className="mx-auto mb-4 h-16 w-16 object-contain" />
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            {isEdit ? "Meu perfil" : "Vamos preparar sua escalada"}
          </h1>
          <p className="mt-2 text-white/75">
            {isEdit
              ? "Atualize seus dados a qualquer momento."
              : "Preencha uma vez e o Everest te acompanha por todo o ciclo."}
          </p>
        </div>

        <Card className="text-foreground shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)]">
          <CardContent className="p-6 md:p-8">
            <form onSubmit={submit} className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <Field label="Nome completo *" value={form.fullName} onChange={(v) => set("fullName", v)} />
              <Field label="E-mail corporativo *" type="email" value={form.email} onChange={(v) => set("email", v)} />
              <Field label="Cargo" value={form.role} onChange={(v) => set("role", v)} />
              <Field label="Área" value={form.area} onChange={(v) => set("area", v)} />
              <Field label="Subárea" value={form.subArea} onChange={(v) => set("subArea", v)} />
              <Field label="Gestor direto" value={form.manager} onChange={(v) => set("manager", v)} />
              <Field label="Time" value={form.team} onChange={(v) => set("team", v)} />
              <Field label="Unidade/empresa" value={form.unit} onChange={(v) => set("unit", v)} />
              <Field label="Ciclo atual" value={form.cycle} onChange={(v) => set("cycle", v)} />
              <Field label="Avatar (URL, opcional)" value={form.avatar || ""} onChange={(v) => set("avatar", v)} />

              <div className="md:col-span-2 mt-2 flex justify-end">
                <Button type="submit" size="lg" className="rounded-full" style={{ background: "var(--gradient-primary)" }}>
                  {isEdit ? "Salvar alterações" : "Iniciar escalada"} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Field({
  label, value, onChange, type = "text",
}: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <Label className="mb-1.5 block text-sm">{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}