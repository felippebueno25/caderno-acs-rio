import { useEffect, useState } from 'react';
import { CheckCircle2, DoorClosed, Truck, XCircle } from 'lucide-react';
import { recordVisit } from '../db/database';
import { VISIT_REASON_LABELS } from '../domain/careLines';
import { todayDateString } from '../domain/visitSchedule';
import type { HouseholdSummary, VisitReason, VisitStatus } from '../types/models';
import { BottomSheet } from './BottomSheet';

interface QuickVisitSheetProps {
  summary: HouseholdSummary | null;
  onClose: () => void;
  onSaved?: () => void;
}

const STATUS_OPTIONS: {
  id: VisitStatus;
  label: string;
  helper: string;
  icon: typeof CheckCircle2;
  activeClass: string;
}[] = [
  {
    id: 'realizada',
    label: 'Realizada',
    helper: 'Atualiza o prazo',
    icon: CheckCircle2,
    activeClass: 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]',
  },
  {
    id: 'ausente',
    label: 'Casa fechada',
    helper: 'Mantém alerta de retorno',
    icon: DoorClosed,
    activeClass: 'border-[#B45309] bg-[#FFFBEB] text-[#B45309]',
  },
  {
    id: 'recusada',
    label: 'Recusada',
    helper: 'Registra no histórico',
    icon: XCircle,
    activeClass: 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]',
  },
  {
    id: 'mudou_se',
    label: 'Mudou-se',
    helper: 'Atualização cadastral',
    icon: Truck,
    activeClass: 'border-[#0F172A] bg-[#F4F5F4] text-[#0F172A]',
  },
];

export function QuickVisitSheet({
  summary,
  onClose,
  onSaved,
}: QuickVisitSheetProps) {
  const [status, setStatus] = useState<VisitStatus>('realizada');
  const [reason, setReason] = useState<VisitReason>('rotina');
  const [date, setDate] = useState(todayDateString());
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (summary) {
      setStatus('realizada');
      setReason(summary.hasHighPriority ? 'prioridade' : 'rotina');
      setDate(todayDateString());
      setNotes('');
    }
  }, [summary]);

  if (!summary) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await recordVisit({
        householdId: summary.household.id,
        date,
        status,
        reason,
        notes,
      });
      onSaved?.();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      open={Boolean(summary)}
      onClose={onClose}
      title="Registrar visita"
      subtitle={`${summary.household.familyName}, ${summary.household.sector} ${summary.household.addressNumber}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="block text-xs font-medium text-[#475569]">
            Desfecho da visita
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {STATUS_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = status === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatus(opt.id)}
                  className={`flex min-h-[58px] flex-col items-start justify-center rounded-lg border px-3 py-2 text-left transition-colors ${
                    selected
                      ? opt.activeClass
                      : 'border-[#DCE2E6] bg-white text-[#475569] hover:bg-[#F4F5F4]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-sm font-semibold">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{opt.label}</span>
                  </div>
                  <span className="mt-0.5 text-[11px] opacity-85">
                    {opt.helper}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="visit-reason"
              className="block text-xs font-medium text-[#475569]"
            >
              Motivo principal
            </label>
            <select
              id="visit-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as VisitReason)}
              className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#0F172A]"
            >
              {(Object.keys(VISIT_REASON_LABELS) as VisitReason[]).map((key) => (
                <option key={key} value={key}>
                  {VISIT_REASON_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="visit-date"
              className="block text-xs font-medium text-[#475569]"
            >
              Data da visita
            </label>
            <input
              id="visit-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="tabular-nums mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="visit-notes"
            className="block text-xs font-medium text-[#475569]"
          >
            Observação (opcional)
          </label>
          <textarea
            id="visit-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: Conferido cartão da gestante, PA aferida..."
            className="mt-1 w-full rounded-lg border border-[#DCE2E6] p-3 text-sm text-[#0F172A] placeholder:text-[#64748B]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-12 w-full items-center justify-center rounded-lg bg-[#0B5C6B] px-4 text-sm font-semibold text-white hover:bg-[#084753] disabled:opacity-50"
        >
          {saving ? 'Salvando...' : 'Salvar visita'}
        </button>
      </form>
    </BottomSheet>
  );
}
