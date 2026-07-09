import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { DivisionSummary, DepartmentSummary } from "@/lib/everest/auditor/types";

type Row = DivisionSummary | DepartmentSummary;

function SummaryTable({ rows, groupLabel }: { rows: Row[]; groupLabel: string }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border/60 bg-white/80 p-12 text-center text-sm text-muted-foreground">
        Execute a auditoria para ver os dados agregados.
      </div>
    );
  }

  const labelKey = groupLabel === "Divisão" ? "division" : "department";

  return (
    <div className="overflow-x-auto rounded-2xl border border-white/60 bg-white/90 shadow-[var(--shadow-soft)]">
      <Table>
        <TableHeader>
          <TableRow className="bg-orange-50/80">
            <TableHead>{groupLabel}</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>% SMART médio</TableHead>
            <TableHead>% 100% SMART</TableHead>
            <TableHead>% Sem meta global</TableHead>
            {(["S", "M", "A", "R", "T"] as const).map((k) => (
              <TableHead key={k}>{k} SIM</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={String(r[groupLabel === "Divisão" ? "division" : "department"])} className="hover:bg-accent/5">
              <TableCell className="font-medium">{String(r[labelKey as keyof Row])}</TableCell>
              <TableCell>{r.total}</TableCell>
              <TableCell>{r.avgSmart}%</TableCell>
              <TableCell>{r.pct100}%</TableCell>
              <TableCell>{r.pctNoGlobal}%</TableCell>
              {(["S", "M", "A", "R", "T"] as const).map((k) => (
                <TableCell key={k} className="text-xs">
                  {r[k].count}{" "}
                  <span className="text-muted-foreground">({r[k].pct}%)</span>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function AuditorDivisionTable({ rows }: { rows: DivisionSummary[] }) {
  return <SummaryTable rows={rows} groupLabel="Divisão" />;
}

export function AuditorDepartmentTable({ rows }: { rows: DepartmentSummary[] }) {
  return <SummaryTable rows={rows} groupLabel="Departamento" />;
}
