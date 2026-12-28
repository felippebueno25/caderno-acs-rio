import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getOrCreateProfile } from '../db/database';
import {
  buildHouseholdSummary,
  sortHouseholdSummariesByPriority,
} from '../domain/visitSchedule';
import type {
  Household,
  HouseholdSummary,
  ProfileConfig,
  Resident,
  Task,
  Visit,
} from '../types/models';

export interface AcsLiveState {
  isLoading: boolean;
  profile?: ProfileConfig;
  households: Household[];
  residents: Resident[];
  residentById: Map<string, Resident>;
  visits: Visit[];
  visitsByHousehold: Map<string, Visit[]>;
  tasks: Task[];
  tasksByHousehold: Map<string, Task[]>;
  summaries: HouseholdSummary[];
  summaryById: Map<string, HouseholdSummary>;
  knownSectors: string[];
  overdueCount: number;
  dueSoonCount: number;
  okCount: number;
  visitsThisMonthCount: number;
  pendingTasks: Task[];
  completedTasks: Task[];
}

export function useAcsData(): AcsLiveState {
  useEffect(() => {
    void getOrCreateProfile();
  }, []);

  const raw = useLiveQuery(async () => {
    const [profile, households, residents, visits, tasks] = await Promise.all([
      db.config.get('profile'),
      db.households.toArray(),
      db.residents.toArray(),
      db.visits.toArray(),
      db.tasks.toArray(),
    ]);
    return { profile, households, residents, visits, tasks };
  }, []);

  if (!raw) {
    return {
      isLoading: true,
      profile: undefined,
      households: [],
      residents: [],
      residentById: new Map(),
      visits: [],
      visitsByHousehold: new Map(),
      tasks: [],
      tasksByHousehold: new Map(),
      summaries: [],
      summaryById: new Map(),
      knownSectors: [],
      overdueCount: 0,
      dueSoonCount: 0,
      okCount: 0,
      visitsThisMonthCount: 0,
      pendingTasks: [],
      completedTasks: [],
    };
  }

  const activeHouseholds = raw.households.filter((h) => h.active);
  const activeResidents = raw.residents.filter((r) => r.active);
  const residentById = new Map(activeResidents.map((r) => [r.id, r]));

  const residentsByHousehold = new Map<string, Resident[]>();
  for (const r of raw.residents) {
    const list = residentsByHousehold.get(r.householdId) ?? [];
    list.push(r);
    residentsByHousehold.set(r.householdId, list);
  }

  const visitsByHousehold = new Map<string, Visit[]>();
  for (const v of raw.visits) {
    const list = visitsByHousehold.get(v.householdId) ?? [];
    list.push(v);
    visitsByHousehold.set(v.householdId, list);
  }

  const tasksByHousehold = new Map<string, Task[]>();
  const openTasksCountByHousehold = new Map<string, number>();
  for (const t of raw.tasks) {
    if (t.householdId) {
      const list = tasksByHousehold.get(t.householdId) ?? [];
      list.push(t);
      tasksByHousehold.set(t.householdId, list);
      if (t.status === 'pendente') {
        openTasksCountByHousehold.set(
          t.householdId,
          (openTasksCountByHousehold.get(t.householdId) ?? 0) + 1,
        );
      }
    }
  }

  const now = new Date();
  const unsortedSummaries = activeHouseholds.map((hh) =>
    buildHouseholdSummary(
      hh,
      residentsByHousehold.get(hh.id) ?? [],
      visitsByHousehold.get(hh.id) ?? [],
      openTasksCountByHousehold.get(hh.id) ?? 0,
      now,
    ),
  );

  const summaries = sortHouseholdSummariesByPriority(unsortedSummaries);
  const summaryById = new Map(summaries.map((s) => [s.household.id, s]));

  const knownSectors = Array.from(
    new Set(activeHouseholds.map((h) => h.sector.trim()).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  let overdueCount = 0;
  let dueSoonCount = 0;
  let okCount = 0;
  for (const s of summaries) {
    if (s.urgency === 'overdue') overdueCount++;
    else if (s.urgency === 'due_soon') dueSoonCount++;
    else okCount++;
  }

  const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const visitsThisMonthCount = raw.visits.filter((v) => {
    if (v.status !== 'realizada') return false;
    return v.date.startsWith(currentYearMonth);
  }).length;

  const pendingTasks = raw.tasks
    .filter((t) => t.status === 'pendente')
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority === 'alta' ? -1 : 1;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    });

  const completedTasks = raw.tasks
    .filter((t) => t.status === 'concluida')
    .sort((a, b) => (b.completedAt ?? b.updatedAt).localeCompare(a.completedAt ?? a.updatedAt));

  return {
    isLoading: false,
    profile: raw.profile,
    households: activeHouseholds,
    residents: activeResidents,
    residentById,
    visits: raw.visits,
    visitsByHousehold,
    tasks: raw.tasks,
    tasksByHousehold,
    summaries,
    summaryById,
    knownSectors,
    overdueCount,
    dueSoonCount,
    okCount,
    visitsThisMonthCount,
    pendingTasks,
    completedTasks,
  };
}
