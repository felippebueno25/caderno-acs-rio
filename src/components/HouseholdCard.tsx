import { CARE_LINE_MAP, URGENCY_STYLES } from '../domain/careLines';
import {
  formatShortDatePtBr,
  formatVisitStatusHeadline,
} from '../domain/visitSchedule';
import type { HouseholdSummary, VisitStatus } from '../types/models';

interface HouseholdCardProps {
  summary: HouseholdSummary;
  onOpenDetail: (householdId: string) => void;
  onQuickVisit: (summary: HouseholdSummary) => void;
}

const UNANSWERED_STATUS_LABELS: Partial<Record<VisitStatus, string>> = {
  ausente: 'Casa fechada',
  recusada: 'Recusada',
  mudou_se: 'Mudou-se',
};

export function HouseholdCard({
  summary,
  onOpenDetail,
  onQuickVisit,
}: HouseholdCardProps) {
  const { household, careLines, urgency, lastUnansweredVisit, openTasksCount } =
    summary;

  const urgencyStyles = URGENCY_STYLES[urgency];
  const unansweredLabel = lastUnansweredVisit
    ? UNANSWERED_STATUS_LABELS[lastUnansweredVisit.status]
    : undefined;

  return (
    <div className="flex items-center justify-between gap-3 py-3.5">
      <button
        type="button"
        onClick={() => onOpenDetail(household.id)}
        className="min-w-0 flex-1 text-left"
      >
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${urgencyStyles.text}`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${urgencyStyles.dot}`}
            />
            <span>{formatVisitStatusHeadline(summary)}</span>
          </span>

          {openTasksCount > 0 && (
            <span className="tabular-nums font-medium text-[#475569]">
              {openTasksCount}{' '}
              {openTasksCount === 1 ? 'pendência' : 'pendências'}
            </span>
          )}

          {lastUnansweredVisit && unansweredLabel && (
            <span className="font-medium text-[#B45309]">
              {unansweredLabel} em {formatShortDatePtBr(lastUnansweredVisit.date)}
            </span>
          )}
        </div>

        <h3 className="mt-1 truncate text-[15px] font-semibold text-[#0F172A]">
          {household.familyName}
        </h3>

        <p className="truncate text-sm text-[#475569]">
          {household.sector}, {household.addressNumber}
        </p>

        {careLines.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {careLines.map((lineId) => {
              const def = CARE_LINE_MAP[lineId];
              if (!def) return null;
              return (
                <span
                  key={lineId}
                  className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${def.badgeClass}`}
                >
                  {def.shortLabel}
                </span>
              );
            })}
          </div>
        )}
      </button>

      <button
        type="button"
        onClick={() => onQuickVisit(summary)}
        className="flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-[#0B5C6B] px-3.5 text-sm font-semibold text-white hover:bg-[#084753] active:bg-[#063640]"
      >
        Visitar
      </button>
    </div>
  );
}
