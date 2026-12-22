import { AlertCircle, CheckCircle2, Clock, DoorClosed, MapPin } from 'lucide-react';
import { CARE_LINE_MAP } from '../domain/careLines';
import {
  formatShortDatePtBr,
  formatVisitStatusHeadline,
} from '../domain/visitSchedule';
import type { HouseholdSummary } from '../types/models';

interface HouseholdCardProps {
  summary: HouseholdSummary;
  onOpenDetail: (householdId: string) => void;
  onQuickVisit: (summary: HouseholdSummary) => void;
}

export function HouseholdCard({
  summary,
  onOpenDetail,
  onQuickVisit,
}: HouseholdCardProps) {
  const { household, careLines, urgency, lastUnansweredVisit, openTasksCount, residents } =
    summary;

  const urgencyStyles = {
    overdue: {
      borderLeft: 'border-l-[#B91C1C]',
      badge: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
      icon: AlertCircle,
    },
    due_soon: {
      borderLeft: 'border-l-[#D97706]',
      badge: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
      icon: Clock,
    },
    ok: {
      borderLeft: 'border-l-[#15803D]',
      badge: 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]',
      icon: CheckCircle2,
    },
  }[urgency];

  const StatusIcon = urgencyStyles.icon;

  return (
    <div
      className={`rounded-xl border border-slate-300 border-l-4 ${urgencyStyles.borderLeft} bg-white transition-colors hover:border-slate-400`}
    >
      <div className="flex items-stretch justify-between gap-2 p-3.5">
        <button
          type="button"
          onClick={() => onOpenDetail(household.id)}
          className="min-w-0 flex-1 text-left"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold ${urgencyStyles.badge}`}
            >
              <StatusIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{formatVisitStatusHeadline(summary)}</span>
            </span>

            {openTasksCount > 0 && (
              <span className="tabular-nums rounded-md border border-blue-300 bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-900">
                {openTasksCount} {openTasksCount === 1 ? 'pendência' : 'pendências'}
              </span>
            )}
          </div>

          <h3 className="mt-1.5 truncate text-base font-bold text-slate-900">
            {household.familyName}
          </h3>

          <p className="text-sm font-medium text-slate-700">
            {household.sector}, {household.addressNumber}
          </p>

          {household.referencePoint && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-600">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <span className="truncate">{household.referencePoint}</span>
            </p>
          )}

          {lastUnansweredVisit && (
            <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">
              <DoorClosed className="h-3.5 w-3.5 shrink-0" />
              <span>
                {lastUnansweredVisit.status === 'ausente'
                  ? 'Casa fechada'
                  : 'Visita recusada'}{' '}
                em {formatShortDatePtBr(lastUnansweredVisit.date)}
              </span>
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {careLines.map((lineId) => {
              const def = CARE_LINE_MAP[lineId];
              if (!def) return null;
              return (
                <span
                  key={lineId}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${def.badgeClass}`}
                >
                  {def.shortLabel}
                </span>
              );
            })}
            <span className="text-xs text-slate-500">
              {residents.length}{' '}
              {residents.length === 1 ? 'morador' : 'moradores'}
            </span>
          </div>
        </button>

        <div className="flex shrink-0 flex-col justify-center">
          <button
            type="button"
            onClick={() => onQuickVisit(summary)}
            className="flex min-h-[46px] items-center justify-center rounded-xl bg-[#0B5C6B] px-3.5 text-sm font-bold text-white hover:bg-[#084753] active:bg-[#063640]"
          >
            Visitar
          </button>
        </div>
      </div>
    </div>
  );
}
