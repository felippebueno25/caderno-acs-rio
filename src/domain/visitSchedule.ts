import type {
  CareLine,
  Household,
  HouseholdSummary,
  Resident,
  Visit,
  VisitUrgency,
} from '../types/models';
import { CARE_LINES, isHighPriorityCareLine } from './careLines';

export const HIGH_PRIORITY_INTERVAL_DAYS = 15;
export const ROUTINE_INTERVAL_DAYS = 30;
export const DUE_SOON_THRESHOLD_DAYS = 5;

function toLocalDayStart(input: string | Date): number {
  if (input instanceof Date) {
    return new Date(input.getFullYear(), input.getMonth(), input.getDate()).getTime();
  }
  // Handle plain YYYY-MM-DD without UTC timezone shift
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const [y, m, d] = input.split('-').map(Number);
    return new Date(y, m - 1, d).getTime();
  }
  const parsed = new Date(input);
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()).getTime();
}

export function diffCalendarDays(fromDate: string | Date, toDate: string | Date): number {
  const start = toLocalDayStart(fromDate);
  const end = toLocalDayStart(toDate);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((end - start) / msPerDay);
}

export function todayDateString(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDatePtBr(dateStr?: string): string {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('pt-BR');
}

export function calculateAgeLabel(birthDate?: string, referenceDate: Date = new Date()): string | null {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
  const [y, m, d] = birthDate.split('-').map(Number);
  const totalMonths =
    (referenceDate.getFullYear() - y) * 12 +
    (referenceDate.getMonth() + 1 - m) -
    (referenceDate.getDate() < d ? 1 : 0);
  if (totalMonths < 0) return null;
  if (totalMonths < 24) {
    return `${totalMonths} ${totalMonths === 1 ? 'mês' : 'meses'}`;
  }
  const years = Math.floor(totalMonths / 12);
  return `${years} ${years === 1 ? 'ano' : 'anos'}`;
}

export function collectOrderedCareLines(residents: Resident[]): CareLine[] {
  const present = new Set<CareLine>();
  for (const resident of residents) {
    if (!resident.active) continue;
    for (const line of resident.careLines) {
      present.add(line);
    }
  }
  return CARE_LINES.filter((def) => present.has(def.id)).map((def) => def.id);
}

export function computeEffectiveIntervalDays(
  household: Household,
  residents: Resident[],
): { intervalDays: number; hasHighPriority: boolean } {
  const activeResidents = residents.filter((r) => r.active);
  const hasHighPriority = activeResidents.some((r) =>
    r.careLines.some((line) => isHighPriorityCareLine(line)),
  );
  if (
    typeof household.customIntervalDays === 'number' &&
    household.customIntervalDays >= 1
  ) {
    return { intervalDays: household.customIntervalDays, hasHighPriority };
  }
  return {
    intervalDays: hasHighPriority ? HIGH_PRIORITY_INTERVAL_DAYS : ROUTINE_INTERVAL_DAYS,
    hasHighPriority,
  };
}

export function buildHouseholdSummary(
  household: Household,
  residents: Resident[],
  visits: Visit[],
  openTasksCount = 0,
  referenceDate: Date = new Date(),
): HouseholdSummary {
  const activeResidents = residents.filter((r) => r.active);
  const careLines = collectOrderedCareLines(activeResidents);
  const { intervalDays, hasHighPriority } = computeEffectiveIntervalDays(
    household,
    activeResidents,
  );

  const sortedVisits = [...visits].sort((a, b) => {
    const dayDiff = toLocalDayStart(b.date) - toLocalDayStart(a.date);
    if (dayDiff !== 0) return dayDiff;
    return b.createdAt.localeCompare(a.createdAt);
  });

  const lastCompletedVisit = sortedVisits.find((v) => v.status === 'realizada');
  const mostRecentVisit = sortedVisits[0];
  const lastUnansweredVisit =
    mostRecentVisit &&
    (mostRecentVisit.status === 'ausente' ||
      mostRecentVisit.status === 'recusada' ||
      mostRecentVisit.status === 'mudou_se') &&
    (!lastCompletedVisit ||
      toLocalDayStart(mostRecentVisit.date) >= toLocalDayStart(lastCompletedVisit.date)) &&
    mostRecentVisit.id !== lastCompletedVisit?.id
      ? mostRecentVisit
      : undefined;

  let daysSinceLastCompleted: number | null = null;
  let daysRemaining: number;
  let urgency: VisitUrgency;

  if (!lastCompletedVisit) {
    daysSinceLastCompleted = null;
    daysRemaining = -intervalDays;
    urgency = 'overdue';
  } else {
    daysSinceLastCompleted = Math.max(
      0,
      diffCalendarDays(lastCompletedVisit.date, referenceDate),
    );
    daysRemaining = intervalDays - daysSinceLastCompleted;
    if (daysRemaining < 0) {
      urgency = 'overdue';
    } else if (daysRemaining <= DUE_SOON_THRESHOLD_DAYS) {
      urgency = 'due_soon';
    } else {
      urgency = 'ok';
    }
  }

  return {
    household,
    residents: activeResidents,
    careLines,
    hasHighPriority,
    effectiveIntervalDays: intervalDays,
    lastCompletedVisit,
    lastUnansweredVisit,
    daysSinceLastCompleted,
    daysRemaining,
    urgency,
    openTasksCount,
  };
}

const URGENCY_RANK: Record<VisitUrgency, number> = {
  overdue: 0,
  due_soon: 1,
  ok: 2,
};

export function sortHouseholdSummariesByPriority(
  summaries: HouseholdSummary[],
): HouseholdSummary[] {
  return [...summaries].sort((a, b) => {
    const rankDiff = URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency];
    if (rankDiff !== 0) return rankDiff;

    if (a.hasHighPriority !== b.hasHighPriority) {
      return a.hasHighPriority ? -1 : 1;
    }

    if (a.daysRemaining !== b.daysRemaining) {
      return a.daysRemaining - b.daysRemaining;
    }

    if (a.openTasksCount !== b.openTasksCount) {
      return b.openTasksCount - a.openTasksCount;
    }

    return a.household.familyName.localeCompare(b.household.familyName, 'pt-BR');
  });
}

export function formatVisitStatusHeadline(summary: HouseholdSummary): string {
  if (summary.daysSinceLastCompleted === null) {
    return 'Sem visita realizada';
  }
  if (summary.daysRemaining < 0) {
    const late = Math.abs(summary.daysRemaining);
    return `${late} ${late === 1 ? 'dia' : 'dias'} em atraso`;
  }
  if (summary.daysRemaining === 0) {
    return 'Vence hoje';
  }
  if (summary.urgency === 'due_soon') {
    return `Vence em ${summary.daysRemaining} ${summary.daysRemaining === 1 ? 'dia' : 'dias'}`;
  }
  return `Em dia (${summary.daysSinceLastCompleted}d atrás)`;
}
