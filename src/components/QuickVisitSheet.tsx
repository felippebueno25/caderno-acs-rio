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
    helper: 'Atualiza o prazo da família',
    icon: CheckCircle2,
    activeClass: 'border-[#15803D] bg-[#F0FDF4] text-[#14532D]',
  },
  {
    id: 'ausente',
    label: 'Casa fechada',
    helper: 'Mantém alerta para retorno',
    icon: DoorClosed,
    activeClass: 'border-[#B45309] bg-[#FFFBEB] text-[#78350F]',
  },
  {
    id: 'recusada',
    label: 'Recusada',
    helper: 'Registra tentativa no histórico',
    icon: XCircle,
    activeClass: 'border-[#B91C1C] bg-[#FEF2F2] text-[#7F1D1D]',
  },
  {
    id: 'mudou_se',
    label: 'Mudou-se',
    helper: 'Sinaliza atualização cadastral',
    icon: Truck,
    activeClass: 'border-slate-600 bg-slate-100 text-slate-900',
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
    setSaving(true);
    await recordVisit({
      householdId: summary.household.id,
      date,
      status,
      reason,
      notes,
    });
    setSaving(false);
    onSaved?.();
    onClose();
  };

  return (
    <BottomSheet
      open={Boolean(summary)}
      onClose={onClose}
      title="Registrar visita domiciliar"
      subtitle={`${summary.household.familyName} — ${summary.household.sector}, ${summary.household.addressNumber}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="block text-sm font-semibold text-slate-800">
            Desfecho da visita
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5">
            {STATUS_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const selected = status === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatus(opt.id)}
                  className={`flex min-h-[60px] flex-col items-start justify-center rounded-xl border-2 px-3 py-2 text-left transition-colors ${
                    selected
                      ? opt.activeClass
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-sm font-bold">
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
              className="block text-sm font-semibold text-slate-800"
            >
              Motivo principal
            </label>
            <select
              id="visit-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as VisitReason)}
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900"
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
              className="block text-sm font-semibold text-slate-800"
            >
              Data da visita
            </label>
            <input
              id="visit-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="tabular-nums mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-medium text-slate-900"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="visit-notes"
            className="block text-sm font-semibold text-slate-800"
          >
            Observação rápida (opcional)
          </label>
          <textarea
            id="visit-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: Conferido cartão da gestante, PA aferida, entregue aviso..."
            className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-[#0B5C6B] px-4 text-base font-bold text-white hover:bg-[#084753] disabled:opacity-50"
        >
          {saving ? 'Salvando...' : 'Salvar visita'}
        </button>
      </form>
    </BottomSheet>
  );
}
