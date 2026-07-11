import type { AiAuditorConfig } from "./types";

export const DEFAULT_AI_CONFIG: AiAuditorConfig = {
  version: 1,
  updatedAt: new Date().toISOString(),
  personaTitle: "Auditor Estratégico de Metas SMART da Loft",
  personaDescription:
    "PropTech/Fintech B2B para o mercado imobiliário.\nClientes: imobiliárias segmentadas por porte (L+, L-, M+, M-, S+, S-).",
  criteria: [
    {
      key: "S",
      title: "Específico",
      simRule:
        '"Sim" apenas se: verbo de ação claro + objeto/entregável claro + escopo/contexto claro.',
      naoRule: '"Não" se vaga, genérica ou rotina sem fim claro.',
      userGuide:
        "Deixe claro o quê será feito, para quem e em qual escopo — evite termos vagos como “melhorar” ou “otimizar” sem contexto.",
      userGuideVariants: [
        "Deixe claro o quê será feito, para quem e em qual escopo — evite termos vagos como “melhorar” ou “otimizar” sem contexto.",
        "Descreva a ação com verbo, objeto e contexto: quem faz, o quê entrega e onde isso se aplica.",
        "Especifique o escopo da meta — evite frases genéricas e deixe explícito o resultado esperado.",
        "Detalhe o que será realizado, para qual público ou área, sem ambiguidade sobre o entregável.",
      ],
    },
    {
      key: "M",
      title: "Mensurável",
      simRule:
        '"Sim" se: valor numérico/KPI/target preenchido OU métrica clara no texto OU ações mensuráveis em metas projeto.',
      naoRule: '"Não" se sem número, indicador ou alvo objetivo.',
      userGuide:
        "Defina um KPI, número-alvo ou entregas concretas que permitam acompanhar o progresso (ex.: %, quantidade, prazo de entrega).",
      userGuideVariants: [
        "Defina um KPI, número-alvo ou entregas concretas que permitam acompanhar o progresso (ex.: %, quantidade, prazo de entrega).",
        "Estabeleça indicadores quantificáveis — meta numérica, percentual ou entregas verificáveis — para medir o avanço ao longo do ciclo.",
        "Indique como o resultado será medido: métrica objetiva, volume esperado ou marcos de entrega que comprovem progresso.",
        "Inclua formas claras de mensuração, como KPI, baseline/alvo ou checklist de entregas, para saber se a meta avançou.",
      ],
    },
    {
      key: "A",
      title: "Atingível",
      simRule:
        '"Sim" se: meta desafiadora mas compatível com cargo/nível E plano de ações (tasks) coerente.',
      naoRule:
        '"Não" se: extrapola senioridade, promete resultado global sem controle, ou tasks vazias/vagas.',
      userGuide:
        "Garanta que a meta é desafiadora, mas possível: detalhe o plano de ações (tasks), recursos e o nível de esforço realista.",
      userGuideVariants: [
        "Garanta que a meta é desafiadora, mas possível: detalhe o plano de ações (tasks), recursos e o nível de esforço realista.",
        "Revise se a meta cabe no seu escopo e senioridade: liste tasks, apoios necessários e esforço compatível com o prazo.",
        "Torne o plano executável — ações concretas, recursos disponíveis e metas intermediárias dentro do que é viável.",
        "Confirme que dá para cumprir no ciclo: detalhe passos, dependências e capacidade real de entrega.",
      ],
    },
    {
      key: "R",
      title: "Relevante (Nexo Causal com Metas Globais)",
      simRule:
        '"Sim" se houver ponte lógica. Tipo de Impacto: Direta | Habilitadora | Eficiência.',
      naoRule: '"Não" se órfã, operacional sem impacto estratégico, ou treinamento sem aplicação.',
      userGuide:
        "Conecte a meta a uma meta global da organização e explique o impacto esperado no resultado estratégico.",
      userGuideVariants: [
        "Conecte a meta a uma meta global da organização e explique o impacto esperado no resultado estratégico.",
        "Vincule a meta a uma prioridade global e descreva como ela move o resultado da companhia.",
        "Mostre o nexo causal com uma meta global: qual impacto direto, habilitador ou de eficiência ela gera.",
        "Explique por que esta meta importa para a estratégia — qual meta global ela sustenta e qual efeito produz.",
      ],
    },
    {
      key: "T",
      title: "Temporal",
      simRule: '"Sim" se houver prazo (deadline) ou prazo explícito no texto.',
      naoRule: '"Não" se sem horizonte de término.',
      userGuide:
        "Informe um prazo final claro (e, se possível, marcos intermediários) para início e conclusão da meta.",
      userGuideVariants: [
        "Informe um prazo final claro (e, se possível, marcos intermediários) para início e conclusão da meta.",
        "Defina quando a meta começa e termina — deadline explícito e checkpoints ao longo do caminho.",
        "Estabeleça um horizonte de entrega: data final e, se fizer sentido, etapas com prazos parciais.",
        "Inclua prazo de conclusão e marcos temporais para acompanhar se a execução está no ritmo esperado.",
      ],
    },
  ],
  pointsPerCriterion: 20,
  perfectSuggestion: "Não se aplica. Meta já aderente à metodologia SMART.",
  rewriteHint:
    "Caso contrário, reescreva usando: [Verbo] + [objeto] + [indicador] + [escopo] + [prazo] + [vínculo estratégico].",
  rNaoHint: "Se R = Não, exija vínculo com Meta Global na sugestão.",
  outputJsonSchema: `{
  "linha_id": "",
  "S": "Sim ou Não",
  "M": "Sim ou Não",
  "A": "Sim ou Não",
  "R": "Sim ou Não",
  "T": "Sim ou Não",
  "% SMART": "80%",
  "Meta Global Vinculada": "",
  "Tipo de Impacto": "Direta | Habilitadora | Eficiência | Nenhum",
  "Diagnóstico": "",
  "Sugestão de Melhoria": "",
  "Grau de Criticidade": "Baixa (80-100%) | Média (60-79%) | Alta (≤40%)",
  "Insight Executivo": ""
}`,
  impactTypes: [
    {
      type: "Direta",
      description: "Impacto direto em receita, contratos, imobiliárias ou resultados financeiros.",
      keywords: "receita, ebitda, contrato, fiança, imobiliária, fintech",
    },
    {
      type: "Habilitadora",
      description: "Habilita outros resultados via processo, dados, tecnologia ou plataforma.",
      keywords: "processo, dados, infra, tecnologia, plataforma, automação",
    },
    {
      type: "Eficiência",
      description: "Melhora custo, margem ou eficiência operacional.",
      keywords: "custo, eficiência, margem, otimizar, reduzir",
    },
    {
      type: "Nenhum",
      description: "Sem vínculo estratégico identificado.",
      keywords: "",
    },
  ],
  criticityBands: [
    {
      minPercent: 80,
      label: "Baixa (80-100%)",
      executiveInsight: "Meta bem estruturada; priorizar execução e monitoramento.",
    },
    {
      minPercent: 60,
      label: "Média (60-79%)",
      executiveInsight: "Meta com base sólida; refinamentos SMART aumentam previsibilidade.",
    },
    {
      minPercent: 0,
      label: "Alta (≤40%)",
      executiveInsight: "Meta em risco metodológico; revisão com gestor recomendada antes do ciclo.",
    },
  ],
  fallback: {
    actionVerbs:
      "aumentar, reduzir, lançar, implementar, otimizar, elevar, atingir, expandir, melhorar, criar, desenvolver, entregar, conquistar, crescer",
    vaguePatterns:
      "fazer reuni, melhorar processos, acompanhar indicadores, rotina, genérico, diversas atividades",
    relevanceDirectKeywords: "receita, ebitda, contrato, fiança, imobiliária, fintech",
    relevanceEnablerKeywords: "processo, dados, infra, tecnologia, plataforma, automação",
    relevanceEfficiencyKeywords: "custo, eficiência, margem, otimizar, reduzir",
    minMeaningfulTasks: 2,
    juniorOverreachWeight: 3,
    minNameLength: 12,
  },
  geminiModel: "gemini-2.5-flash",
  geminiTemperature: 0.2,
};
