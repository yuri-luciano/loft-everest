export type GoalStatus =
  | "rascunho"
  | "enviada"
  | "aprovada"
  | "em_andamento"
  | "em_risco"
  | "concluida"
  | "reprovada"
  | "devolvida";

export type GoalType = "individual" | "coletiva" | "organizacional";

export type GoalCategory =
  | "receita"
  | "eficiencia"
  | "qualidade"
  | "produto"
  | "cliente"
  | "pessoas"
  | "operacoes"
  | "tecnologia"
  | "outro";

export type Confidence = "alta" | "media" | "baixa";
export type Unit = "%" | "R$" | "quantidade" | "dias" | "nota" | "outro";

export type GoalKind = "numerica" | "projeto";
export type TaskStatus = "nao_iniciado" | "em_andamento" | "cancelado" | "concluido";

export interface GoalTask {
  id: string;
  title: string;
  status: TaskStatus;
  assignee?: string;
  deadline?: string;
  createdAt: string;
}

export interface Profile {
  fullName: string;
  email: string;
  role: string;
  area: string;
  subArea: string;
  manager: string;
  team: string;
  unit: string;
  cycle: string;
  avatar?: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  name: string;
  description: string;
  ownerEmail: string;
  ownerName: string;
  area: string;
  team: string;
  manager: string;
  cycle: string;
  type: GoalType;
  category: GoalCategory;
  parentGoalId?: string;
  kpi: string;
  startValue: number;
  currentValue: number;
  targetValue: number;
  unit: Unit;
  deadline: string;
  weight: number;
  confidence: Confidence;
  status: GoalStatus;
  evidence: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  lastProgressAt?: string;
  smart?: SmartAnalysis;
  goalKind?: GoalKind;
  tasks?: GoalTask[];
  assignees?: string[];
}

export interface SmartAnalysis {
  score: number;
  scores: { S: number; M: number; A: number; R: number; T: number };
  diagnosis: string;
  strengths: string[];
  issues: string[];
  suggestions: string[];
  rewritten: string;
  classification: "excelente" | "boa" | "media" | "fraca";
  hasParentGoal: boolean;
  analyzedAt: string;
  verdicts?: { S: "Sim" | "Não"; M: "Sim" | "Não"; A: "Sim" | "Não"; R: "Sim" | "Não"; T: "Sim" | "Não" };
  impactType?: "Direta" | "Habilitadora" | "Eficiência" | "Nenhum";
  linkedGlobalGoal?: string;
  criticity?: "Baixa (80-100%)" | "Média (60-79%)" | "Alta (≤40%)";
  executiveInsight?: string;
  source?: "gemini" | "fallback";
}

export interface ProgressUpdate {
  id: string;
  goalId: string;
  authorEmail: string;
  newValue: number;
  percent: number;
  comment: string;
  evidence: string;
  blockers: string;
  nextStep: string;
  confidence: Confidence;
  createdAt: string;
}

export type FeedbackType =
  | "positivo"
  | "orientacao"
  | "melhoria"
  | "reconhecimento"
  | "risco";

export interface Feedback {
  id: string;
  goalId?: string;
  from: string;
  to: string;
  type: FeedbackType;
  message: string;
  createdAt: string;
}

export interface PDI {
  id: string;
  ownerEmail: string;
  competency: string;
  objective: string;
  action: string;
  goalId?: string;
  deadline: string;
  status: "planejado" | "em_andamento" | "concluido";
  evidence: string;
  notes: string;
  createdAt: string;
}

export interface Approval {
  id: string;
  goalId: string;
  approver: string;
  action: "aprovada" | "reprovada" | "devolvida";
  comment: string;
  fromStatus: GoalStatus;
  toStatus: GoalStatus;
  createdAt: string;
}

export interface GoalChangeLog {
  id: string;
  goalId: string;
  goalName: string;
  ownerEmail: string;
  action: "created" | "updated" | "deleted";
  summary: string;
  createdAt: string;
}