import Dexie, { type EntityTable } from 'dexie';
import type {
  Household,
  ProfileConfig,
  Resident,
  Task,
  Visit,
} from '../types/models';

export class AcsDatabase extends Dexie {
  config!: EntityTable<ProfileConfig, 'id'>;
  households!: EntityTable<Household, 'id'>;
  residents!: EntityTable<Resident, 'id'>;
  visits!: EntityTable<Visit, 'id'>;
  tasks!: EntityTable<Task, 'id'>;

  constructor(name = 'CadernoAcsRioDB') {
    super(name);
    this.version(1).stores({
      config: 'id',
      households: 'id, sector, familyName, active, isDemo, updatedAt',
      residents: 'id, householdId, name, active, isDemo, *careLines',
      visits: 'id, householdId, date, status, isDemo',
      tasks: 'id, householdId, residentId, category, status, priority, dueDate, isDemo',
    });
  }
}

export const db = new AcsDatabase();

export function createId(): string {
  return globalThis.crypto.randomUUID();
}

export function createDefaultProfile(): ProfileConfig {
  return {
    id: 'profile',
    unitName: '',
    teamName: '',
    microarea: '',
    agentName: '',
    pinEnabled: false,
    onboardingCompleted: false,
    isDemoLoaded: false,
    updatedAt: new Date().toISOString(),
  };
}

export async function getOrCreateProfile(
  database: AcsDatabase = db,
): Promise<ProfileConfig> {
  const existing = await database.config.get('profile');
  if (existing) return existing;
  const fresh = createDefaultProfile();
  await database.config.put(fresh);
  return fresh;
}

export async function updateProfile(
  patch: Partial<Omit<ProfileConfig, 'id'>>,
  database: AcsDatabase = db,
): Promise<ProfileConfig> {
  const current = await getOrCreateProfile(database);
  const updated: ProfileConfig = {
    ...current,
    ...patch,
    id: 'profile',
    updatedAt: new Date().toISOString(),
  };
  await database.config.put(updated);
  return updated;
}

export interface HouseholdInput {
  sector: string;
  addressNumber: string;
  referencePoint?: string;
  familyName: string;
  phone?: string;
  customIntervalDays?: number;
  notes?: string;
  active?: boolean;
}

export async function saveHousehold(
  input: HouseholdInput,
  existingId?: string,
  database: AcsDatabase = db,
): Promise<Household> {
  const now = new Date().toISOString();
  const existing = existingId ? await database.households.get(existingId) : undefined;

  const record: Household = {
    id: existing?.id ?? createId(),
    sector: input.sector.trim(),
    addressNumber: input.addressNumber.trim(),
    referencePoint: input.referencePoint?.trim() || undefined,
    familyName: input.familyName.trim(),
    phone: input.phone?.trim() || undefined,
    customIntervalDays:
      typeof input.customIntervalDays === 'number' && input.customIntervalDays >= 1
        ? Math.round(input.customIntervalDays)
        : undefined,
    notes: input.notes?.trim() || undefined,
    active: input.active ?? existing?.active ?? true,
    isDemo: existing?.isDemo ?? false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  await database.households.put(record);
  return record;
}

export async function deleteHouseholdCascade(
  householdId: string,
  database: AcsDatabase = db,
): Promise<void> {
  await database.transaction(
    'rw',
    [database.households, database.residents, database.visits, database.tasks],
    async () => {
      await database.residents.where('householdId').equals(householdId).delete();
      await database.visits.where('householdId').equals(householdId).delete();
      await database.tasks.where('householdId').equals(householdId).delete();
      await database.households.delete(householdId);
    },
  );
}

export interface ResidentInput {
  householdId: string;
  name: string;
  nickname?: string;
  birthDate?: string;
  phone?: string;
  cns?: string;
  cpf?: string;
  vitacareId?: string;
  careLines: Resident['careLines'];
  notes?: string;
  active?: boolean;
}

export async function saveResident(
  input: ResidentInput,
  existingId?: string,
  database: AcsDatabase = db,
): Promise<Resident> {
  const now = new Date().toISOString();
  const existing = existingId ? await database.residents.get(existingId) : undefined;

  const record: Resident = {
    id: existing?.id ?? createId(),
    householdId: input.householdId,
    name: input.name.trim(),
    nickname: input.nickname?.trim() || undefined,
    birthDate: input.birthDate?.trim() || undefined,
    phone: input.phone?.trim() || undefined,
    cns: input.cns?.trim() || undefined,
    cpf: input.cpf?.trim() || undefined,
    vitacareId: input.vitacareId?.trim() || undefined,
    careLines: [...new Set(input.careLines)],
    notes: input.notes?.trim() || undefined,
    active: input.active ?? existing?.active ?? true,
    isDemo: existing?.isDemo ?? false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  await database.residents.put(record);
  return record;
}

export async function deleteResidentCascade(
  residentId: string,
  database: AcsDatabase = db,
): Promise<void> {
  await database.transaction('rw', [database.residents, database.tasks], async () => {
    const linkedTasks = await database.tasks
      .where('residentId')
      .equals(residentId)
      .toArray();
    for (const task of linkedTasks) {
      await database.tasks.put({ ...task, residentId: undefined });
    }
    await database.residents.delete(residentId);
  });
}

export interface VisitInput {
  householdId: string;
  date: string;
  status: Visit['status'];
  reason: Visit['reason'];
  notes?: string;
}

export async function recordVisit(
  input: VisitInput,
  database: AcsDatabase = db,
): Promise<Visit> {
  const now = new Date().toISOString();
  const household = await database.households.get(input.householdId);
  const visit: Visit = {
    id: createId(),
    householdId: input.householdId,
    date: input.date,
    status: input.status,
    reason: input.reason,
    notes: input.notes?.trim() || undefined,
    isDemo: Boolean(household?.isDemo),
    createdAt: now,
  };
  await database.visits.put(visit);
  return visit;
}

export async function deleteVisit(
  visitId: string,
  database: AcsDatabase = db,
): Promise<void> {
  await database.visits.delete(visitId);
}

export interface TaskInput {
  householdId?: string;
  residentId?: string;
  category: Task['category'];
  title: string;
  notes?: string;
  dueDate?: string;
  priority: Task['priority'];
}

export async function saveTask(
  input: TaskInput,
  existingId?: string,
  database: AcsDatabase = db,
): Promise<Task> {
  const now = new Date().toISOString();
  const existing = existingId ? await database.tasks.get(existingId) : undefined;

  const task: Task = {
    id: existing?.id ?? createId(),
    householdId: input.householdId || undefined,
    residentId: input.residentId || undefined,
    category: input.category,
    title: input.title.trim(),
    notes: input.notes?.trim() || undefined,
    dueDate: input.dueDate?.trim() || undefined,
    priority: input.priority,
    status: existing?.status ?? 'pendente',
    completedAt: existing?.completedAt,
    isDemo: existing?.isDemo ?? false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  await database.tasks.put(task);
  return task;
}

export async function toggleTaskStatus(
  taskId: string,
  database: AcsDatabase = db,
): Promise<Task | undefined> {
  const existing = await database.tasks.get(taskId);
  if (!existing) return undefined;
  const now = new Date().toISOString();
  const nextStatus = existing.status === 'pendente' ? 'concluida' : 'pendente';
  const updated: Task = {
    ...existing,
    status: nextStatus,
    completedAt: nextStatus === 'concluida' ? now : undefined,
    updatedAt: now,
  };
  await database.tasks.put(updated);
  return updated;
}

export async function deleteTask(
  taskId: string,
  database: AcsDatabase = db,
): Promise<void> {
  await database.tasks.delete(taskId);
}
