export type CareLine =
  | 'gestante'
  | 'puerpera'
  | 'crianca_menor_2'
  | 'tuberculose'
  | 'hanseniase'
  | 'acamado'
  | 'hipertensao'
  | 'diabetes'
  | 'idoso_fragil'
  | 'saude_mental';

export type VisitStatus = 'realizada' | 'ausente' | 'recusada' | 'mudou_se';

export type VisitReason =
  | 'rotina'
  | 'prioridade'
  | 'busca_ativa'
  | 'entrega_exame'
  | 'cadastro'
  | 'outro';

export type TaskCategory =
  | 'avisar_sisreg'
  | 'entregar_exame'
  | 'vacinacao'
  | 'bolsa_familia'
  | 'busca_ativa'
  | 'outro';

export type TaskPriority = 'alta' | 'normal';

export type TaskStatus = 'pendente' | 'concluida';

export type VisitUrgency = 'overdue' | 'due_soon' | 'ok';

export interface ProfileConfig {
  id: 'profile';
  unitName: string;
  teamName: string;
  microarea: string;
  agentName: string;
  pinEnabled: boolean;
  pinHash?: string;
  pinSalt?: string;
  onboardingCompleted: boolean;
  isDemoLoaded: boolean;
  lastBackupAt?: string;
  updatedAt: string;
}

export interface Household {
  id: string;
  sector: string; // Rua, Beco, Viela, Escadaria, Bloco
  addressNumber: string; // Nº, Casa, Apto, Lote
  referencePoint?: string;
  familyName: string; // Ex.: "Família Dona Maria"
  phone?: string;
  customIntervalDays?: number;
  notes?: string;
  active: boolean;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Resident {
  id: string;
  householdId: string;
  name: string;
  nickname?: string;
  birthDate?: string; // YYYY-MM-DD
  phone?: string;
  cns?: string; // Cartão Nacional de Saúde (15 dígitos)
  cpf?: string;
  vitacareId?: string; // Nº Prontuário VitaCare / Família
  careLines: CareLine[];
  notes?: string;
  active: boolean;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Visit {
  id: string;
  householdId: string;
  date: string; // ISO date or YYYY-MM-DD
  status: VisitStatus;
  reason: VisitReason;
  notes?: string;
  isDemo?: boolean;
  createdAt: string;
}

export interface Task {
  id: string;
  householdId?: string;
  residentId?: string;
  category: TaskCategory;
  title: string;
  notes?: string;
  dueDate?: string; // YYYY-MM-DD
  priority: TaskPriority;
  status: TaskStatus;
  completedAt?: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HouseholdSummary {
  household: Household;
  residents: Resident[];
  careLines: CareLine[];
  hasHighPriority: boolean;
  effectiveIntervalDays: number;
  lastCompletedVisit?: Visit;
  lastUnansweredVisit?: Visit;
  daysSinceLastCompleted: number | null;
  daysRemaining: number;
  urgency: VisitUrgency;
  openTasksCount: number;
}

export interface BackupPayloadData {
  config?: ProfileConfig;
  households: Household[];
  residents: Resident[];
  visits: Visit[];
  tasks: Task[];
}
