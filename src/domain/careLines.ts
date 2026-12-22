import type { CareLine, TaskCategory, VisitReason, VisitStatus } from '../types/models';

export interface CareLineDefinition {
  id: CareLine;
  label: string;
  shortLabel: string;
  highPriority: boolean;
  defaultIntervalDays: number;
  badgeClass: string;
}

export const CARE_LINES: CareLineDefinition[] = [
  {
    id: 'gestante',
    label: 'Gestante (Pré-natal)',
    shortLabel: 'Gestante',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: 'bg-[#FCE7F3] text-[#9D174D] border-[#F9A8D4]',
  },
  {
    id: 'puerpera',
    label: 'Puérpera',
    shortLabel: 'Puérpera',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: 'bg-[#FAE8FF] text-[#86198F] border-[#F0ABFC]',
  },
  {
    id: 'crianca_menor_2',
    label: 'Criança < 2 anos',
    shortLabel: '< 2 anos',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: 'bg-[#E0F2FE] text-[#075985] border-[#7DD3FC]',
  },
  {
    id: 'tuberculose',
    label: 'Tuberculose (TDO)',
    shortLabel: 'TB / TDO',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
  },
  {
    id: 'hanseniase',
    label: 'Hanseníase',
    shortLabel: 'Hanseníase',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: 'bg-[#FFEDD5] text-[#9A3412] border-[#FDBA74]',
  },
  {
    id: 'acamado',
    label: 'Acamado / Domiciliado',
    shortLabel: 'Acamado',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
  },
  {
    id: 'hipertensao',
    label: 'Hipertensão (HAS)',
    shortLabel: 'HAS',
    highPriority: false,
    defaultIntervalDays: 30,
    badgeClass: 'bg-[#F1F5F9] text-[#1E293B] border-[#CBD5E1]',
  },
  {
    id: 'diabetes',
    label: 'Diabetes (DM)',
    shortLabel: 'DM',
    highPriority: false,
    defaultIntervalDays: 30,
    badgeClass: 'bg-[#ECFEFF] text-[#155E75] border-[#A5F3FC]',
  },
  {
    id: 'idoso_fragil',
    label: 'Idoso frágil',
    shortLabel: 'Idoso frágil',
    highPriority: false,
    defaultIntervalDays: 30,
    badgeClass: 'bg-[#F3E8FF] text-[#6B21A8] border-[#D8B4FE]',
  },
  {
    id: 'saude_mental',
    label: 'Saúde Mental',
    shortLabel: 'Saúde Mental',
    highPriority: false,
    defaultIntervalDays: 30,
    badgeClass: 'bg-[#CCFBF1] text-[#115E59] border-[#5EEAD4]',
  },
];

export const CARE_LINE_MAP: Record<CareLine, CareLineDefinition> = Object.fromEntries(
  CARE_LINES.map((c) => [c.id, c]),
) as Record<CareLine, CareLineDefinition>;

export function isHighPriorityCareLine(careLine: CareLine): boolean {
  return CARE_LINE_MAP[careLine]?.highPriority ?? false;
}

export interface TaskCategoryDefinition {
  id: TaskCategory;
  label: string;
  shortLabel: string;
  badgeClass: string;
}

export const TASK_CATEGORIES: TaskCategoryDefinition[] = [
  {
    id: 'avisar_sisreg',
    label: 'Avisar vaga SISREG',
    shortLabel: 'SISREG',
    badgeClass: 'bg-[#DBEAFE] text-[#1E40AF] border-[#93C5FD]',
  },
  {
    id: 'entregar_exame',
    label: 'Entregar resultado de exame',
    shortLabel: 'Exame',
    badgeClass: 'bg-[#E0E7FF] text-[#3730A3] border-[#A5B4FC]',
  },
  {
    id: 'vacinacao',
    label: 'Busca ativa de vacinação',
    shortLabel: 'Vacina',
    badgeClass: 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]',
  },
  {
    id: 'bolsa_familia',
    label: 'Pesagem Bolsa Família',
    shortLabel: 'Bolsa Família',
    badgeClass: 'bg-[#FEF9C3] text-[#854D0E] border-[#FDE047]',
  },
  {
    id: 'busca_ativa',
    label: 'Busca ativa / Faltoso',
    shortLabel: 'Busca Ativa',
    badgeClass: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
  },
  {
    id: 'outro',
    label: 'Outro lembrete',
    shortLabel: 'Outro',
    badgeClass: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
  },
];

export const TASK_CATEGORY_MAP: Record<TaskCategory, TaskCategoryDefinition> = Object.fromEntries(
  TASK_CATEGORIES.map((t) => [t.id, t]),
) as Record<TaskCategory, TaskCategoryDefinition>;

export const VISIT_STATUS_LABELS: Record<
  VisitStatus,
  { label: string; badgeClass: string }
> = {
  realizada: {
    label: 'Realizada',
    badgeClass: 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]',
  },
  ausente: {
    label: 'Casa fechada / Ausente',
    badgeClass: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
  },
  recusada: {
    label: 'Recusada',
    badgeClass: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
  },
  mudou_se: {
    label: 'Mudou-se',
    badgeClass: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
  },
};

export const VISIT_REASON_LABELS: Record<VisitReason, string> = {
  rotina: 'Visita periódica',
  prioridade: 'Acompanhamento prioritário',
  busca_ativa: 'Busca ativa',
  entrega_exame: 'Aviso SISREG / Exame',
  cadastro: 'Cadastro / Atualização',
  outro: 'Outro motivo',
};
