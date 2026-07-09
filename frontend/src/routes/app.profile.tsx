import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/everest/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useProfile, saveProfile } from "@/lib/everest/storage";
import type { Profile } from "@/lib/everest/types";
import { toast } from "sonner";

export const Route = createFileRoute("/app/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const profile = useProfile();
  const navigate = useNavigate();
  const [f, setF] = useState<Profile | null>(profile);

  useEffect(() => { setF(profile); }, [profile]);

  if (!f) return null;
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setF((s) => (s ? { ...s, [k]: v } : s));

  const save = () => {
    if (!f.fullName || !f.email) { toast.error("Nome e e-mail obrigatórios"); return; }
    saveProfile({ ...f, email: f.email.trim().toLowerCase() });
    toast.success("Perfil atualizado");
    navigate({ to: "/app" });
  };

  return (
    <div>
      <PageHeader title="Meu perfil" subtitle="Atualize seus dados sempre que precisar." />
      <Card className="border-border/60 shadow-[var(--shadow-soft)]">
        <CardContent className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
          <Field label="Nome completo" v={f.fullName} on={(v) => set("fullName", v)} />
          <Field label="E-mail corporativo" v={f.email} on={(v) => set("email", v)} type="email" />
          <Field label="Cargo" v={f.role} on={(v) => set("role", v)} />
          <Field label="Área" v={f.area} on={(v) => set("area", v)} />
          <Field label="Subárea" v={f.subArea} on={(v) => set("subArea", v)} />
          <Field label="Gestor direto" v={f.manager} on={(v) => set("manager", v)} />
          <Field label="Time" v={f.team} on={(v) => set("team", v)} />
          <Field label="Unidade" v={f.unit} on={(v) => set("unit", v)} />
          <Field label="Ciclo atual" v={f.cycle} on={(v) => set("cycle", v)} />
          <div className="md:col-span-2 flex justify-end">
            <Button onClick={save} style={{ background: "var(--gradient-primary)" }}>Salvar alterações</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, v, on, type = "text" }: { label: string; v: string; on: (v: string) => void; type?: string }) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      <Input type={type} value={v} onChange={(e) => on(e.target.value)} />
    </div>
  );
}