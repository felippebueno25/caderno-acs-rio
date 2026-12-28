import { describe, expect, it } from 'vitest';
import {
  buildHouseholdSummary,
  computeEffectiveIntervalDays,
  sortHouseholdSummariesByPriority,
} from '../visitSchedule';
import type { Household, Resident, Visit } from '../../types/models';

const refDate = new Date(2026, 11, 22, 10, 0, 0); // 2026-12-22 local

function makeHousehold(overrides: Partial<Household> = {}): Household {
  return {
    id: 'hh-1',
    sector: 'Beco da Esperança',
    addressNumber: '12',
    familyName: 'Família Teste',
    active: true,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
    ...overrides,
  };
}

function makeResident(overrides: Partial<Resident> = {}): Resident {
  return {
    id: 'res-1',
    householdId: 'hh-1',
    name: 'Maria Silva',
    careLines: [],
    active: true,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
    ...overrides,
  };
}

function makeVisit(overrides: Partial<Visit> = {}): Visit {
  return {
    id: 'vis-1',
    householdId: 'hh-1',
    date: '2026-12-10',
    status: 'realizada',
    reason: 'rotina',
    createdAt: '2026-12-10T12:00:00.000Z',
    ...overrides,
  };
}

describe('visitSchedule domain rules (SMS-Rio)', () => {
  it('uses 15-day interval for high-priority care lines and 30-day for routine', () => {
    const hh = makeHousehold();
    const routineResident = makeResident({ careLines: ['hipertensao', 'diabetes'] });
    const pregnantResident = makeResident({ id: 'res-2', careLines: ['gestante'] });

    expect(computeEffectiveIntervalDays(hh, [routineResident])).toEqual({
      intervalDays: 30,
      hasHighPriority: false,
    });

    expect(computeEffectiveIntervalDays(hh, [routineResident, pregnantResident])).toEqual({
      intervalDays: 15,
      hasHighPriority: true,
    });
  });

  it('allows customIntervalDays to override automatic interval while preserving risk flag', () => {
    const hh = makeHousehold({ customIntervalDays: 7 });
    const tbResident = makeResident({ careLines: ['tuberculose'] });

    expect(computeEffectiveIntervalDays(hh, [tbResident])).toEqual({
      intervalDays: 7,
      hasHighPriority: true,
    });
  });

  it('does not reset overdue status when latest visit is ausente or recusada', () => {
    const hh = makeHousehold();
    const res = makeResident({ careLines: ['gestante'] }); // 15d interval
    const completed19DaysAgo = makeVisit({
      id: 'v-old',
      date: '2026-12-03', // 19 days before 2026-12-22
      status: 'realizada',
    });
    const closedYesterday = makeVisit({
      id: 'v-closed',
      date: '2026-12-21',
      status: 'ausente',
    });

    const summary = buildHouseholdSummary(
      hh,
      [res],
      [completed19DaysAgo, closedYesterday],
      1,
      refDate,
    );

    expect(summary.urgency).toBe('overdue');
    expect(summary.daysSinceLastCompleted).toBe(19);
    expect(summary.daysRemaining).toBe(-4);
    expect(summary.lastUnansweredVisit?.id).toBe('v-closed');
  });

  it('tracks mudou_se as lastUnansweredVisit without resetting visit interval', () => {
    const hh = makeHousehold();
    const res = makeResident({ careLines: ['hipertensao'] }); // 30d interval
    const completed40DaysAgo = makeVisit({
      id: 'v-old',
      date: '2026-11-12',
      status: 'realizada',
    });
    const movedYesterday = makeVisit({
      id: 'v-moved',
      date: '2026-12-21',
      status: 'mudou_se',
    });

    const summary = buildHouseholdSummary(
      hh,
      [res],
      [completed40DaysAgo, movedYesterday],
      0,
      refDate,
    );

    expect(summary.urgency).toBe('overdue');
    expect(summary.lastUnansweredVisit?.id).toBe('v-moved');
    expect(summary.lastUnansweredVisit?.status).toBe('mudou_se');
  });

  it('classifies due_soon when 5 or fewer days remain, and ok otherwise', () => {
    const hh = makeHousehold();
    const res = makeResident({ careLines: ['acamado'] }); // 15d

    const summaryDueSoon = buildHouseholdSummary(
      hh,
      [res],
      [makeVisit({ date: '2026-12-10' })], // 12 days ago -> 3 days remaining
      0,
      refDate,
    );
    expect(summaryDueSoon.urgency).toBe('due_soon');
    expect(summaryDueSoon.daysRemaining).toBe(3);

    const summaryOk = buildHouseholdSummary(
      hh,
      [res],
      [makeVisit({ date: '2026-12-18' })], // 4 days ago -> 11 days remaining
      0,
      refDate,
    );
    expect(summaryOk.urgency).toBe('ok');
    expect(summaryOk.daysRemaining).toBe(11);
  });

  it('sorts overdue high-priority households ahead of routine overdue and due_soon', () => {
    const hhOk = buildHouseholdSummary(
      makeHousehold({ id: 'ok', familyName: 'Família Em Dia' }),
      [],
      [makeVisit({ date: '2026-12-20' })],
      0,
      refDate,
    );
    const hhRoutineOverdue = buildHouseholdSummary(
      makeHousehold({ id: 'routine-late', familyName: 'Família Rotina Atrasada' }),
      [makeResident({ careLines: ['hipertensao'] })],
      [makeVisit({ date: '2026-11-10' })], // 42d ago -> -12d remaining
      0,
      refDate,
    );
    const hhPriorityOverdue = buildHouseholdSummary(
      makeHousehold({ id: 'prio-late', familyName: 'Família Gestante Atrasada' }),
      [makeResident({ careLines: ['gestante'] })],
      [makeVisit({ date: '2026-12-05' })], // 17d ago -> -2d remaining
      0,
      refDate,
    );

    const sorted = sortHouseholdSummariesByPriority([
      hhOk,
      hhRoutineOverdue,
      hhPriorityOverdue,
    ]);

    expect(sorted.map((s) => s.household.id)).toEqual([
      'prio-late',
      'routine-late',
      'ok',
    ]);
  });
});
