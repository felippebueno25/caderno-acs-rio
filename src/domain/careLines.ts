import type {
  CareLine,
  TaskCategory,
  VisitReason,
  VisitStatus,
  VisitUrgency,
} from '../types/models';

export interface CareLineDefinition {
  id: CareLine;
  label: string;
  shortLabel: string;
  highPriority: boolean;
  defaultIntervalDays: number;
  badgeClass: string;
}

const NEUTRAL_TAG = 'bg-[#F4F5F4] text-[#334155] border-[#DCE2E6]';

export const CARE_LINES: CareLineDefinition[] = [
  {
    id: 'gestante',
    label: 'Gestante (Pré-natal)',
    shortLabel: 'Gestante',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'puerpera',
    label: 'Puérpera',
    shortLabel: 'Puérpera',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'crianca_menor_2',
    label: 'Criança < 2 anos',
    shortLabel: '< 2 anos',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'tuberculose',
    label: 'Tuberculose (TDO)',
    shortLabel: 'TB / TDO',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'hanseniase',
    label: 'Hanseníase',
    shortLabel: 'Hanseníase',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'acamado',
    label: 'Acamado / Domiciliado',
    shortLabel: 'Acamado',
    highPriority: true,
    defaultIntervalDays: 15,
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'hipertensao',
    label: 'Hipertensão (HAS)',
    shortLabel: 'HAS',
    highPriority: false,
    defaultIntervalDays: 30,
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'diabetes',
    label: 'Diabetes (DM)',
    shortLabel: 'DM',
    highPriority: false,
    defaultIntervalDays: 30,
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'idoso_fragil',
    label: 'Idoso frágil',
    shortLabel: 'Idoso frágil',
    highPriority: false,
    defaultIntervalDays: 30,
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'saude_mental',
    label: 'Saúde Mental',
    shortLabel: 'Saúde Mental',
    highPriority: false,
    defaultIntervalDays: 30,
    badgeClass: NEUTRAL_TAG,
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
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'entregar_exame',
    label: 'Entregar resultado de exame',
    shortLabel: 'Exame',
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'vacinacao',
    label: 'Busca ativa de vacinação',
    shortLabel: 'Vacina',
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'bolsa_familia',
    label: 'Pesagem Bolsa Família',
    shortLabel: 'Bolsa Família',
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'busca_ativa',
    label: 'Busca ativa / Faltoso',
    shortLabel: 'Busca Ativa',
    badgeClass: NEUTRAL_TAG,
  },
  {
    id: 'outro',
    label: 'Outra pendência',
    shortLabel: 'Outro',
    badgeClass: NEUTRAL_TAG,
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
    badgeClass: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
  },
  ausente: {
    label: 'Casa fechada / Ausente',
    badgeClass: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  },
  recusada: {
    label: 'Recusada',
    badgeClass: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  },
  mudou_se: {
    label: 'Mudou-se',
    badgeClass: NEUTRAL_TAG,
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

export const URGENCY_STYLES: Record<
  VisitUrgency,
  { dot: string; text: string }
> = {
  overdue: {
    dot: 'bg-[#B91C1C]',
    text: 'text-[#B91C1C]',
  },
  due_soon: {
    dot: 'bg-[#B45309]',
    text: 'text-[#B45309]',
  },
  ok: {
    dot: 'bg-[#15803D]',
    text: 'text-[#15803D]',
  },
};
