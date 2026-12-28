import { useEffect, useState } from 'react';
import { saveTask } from '../db/database';
import { TASK_CATEGORIES } from '../domain/careLines';
import type {
  Household,
  Resident,
  Task,
  TaskCategory,
  TaskPriority,
} from '../types/models';
import { BottomSheet } from './BottomSheet';

interface TaskFormSheetProps {
  open: boolean;
  onClose: () => void;
  households: Household[];
  residents: Resident[];
  defaultHouseholdId?: string;
  defaultResidentId?: string;
  existing?: Task;
  onSaved?: (task: Task) => void;
}

export function TaskFormSheet({
  open,
  onClose,
  households,
  residents,
  defaultHouseholdId,
  defaultResidentId,
  existing,
  onSaved,
}: TaskFormSheetProps) {
  const [category, setCategory] = useState<TaskCategory>('avisar_sisreg');
  const [title, setTitle] = useState('');
  const [householdId, setHouseholdId] = useState('');
  const [residentId, setResidentId] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('normal');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (existing) {
      setCategory(existing.category);
      setTitle(existing.title);
      setHouseholdId(existing.householdId ?? '');
      setResidentId(existing.residentId ?? '');
      setPriority(existing.priority);
      setDueDate(existing.dueDate ?? '');
      setNotes(existing.notes ?? '');
    } else {
      setCategory('avisar_sisreg');
      setTitle('');
      setHouseholdId(defaultHouseholdId ?? '');
      setResidentId(defaultResidentId ?? '');
      setPriority('normal');
      setDueDate('');
      setNotes('');
    }
  }, [open, existing, defaultHouseholdId, defaultResidentId]);

  const filteredResidents = householdId
    ? residents.filter((r) => r.householdId === householdId)
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      setSaving(true);
      const saved = await saveTask(
        {
          category,
          title,
          householdId: householdId || undefined,
          residentId: residentId || undefined,
          priority,
          dueDate: dueDate || undefined,
          notes,
        },
        existing?.id,
      );
      onSaved?.(saved);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={existing ? 'Editar pendência' : 'Nova pendência'}
      subtitle="SISREG, entrega de exames, vacinação, Bolsa Família ou busca ativa"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <span className="block text-xs font-medium text-[#475569]">
            Categoria
          </span>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {TASK_CATEGORIES.map((cat) => {
              const selected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-[#0F172A] bg-[#0F172A] text-white'
                      : 'border-[#DCE2E6] bg-[#F4F5F4] text-[#334155] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="tsk-title"
            className="block text-xs font-medium text-[#475569]"
          >
            O que precisa ser feito? *
          </label>
          <input
            id="tsk-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex.: Avisar consulta de cardiologia pelo SISREG"
            className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A] placeholder:text-[#64748B]"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tsk-hh"
              className="block text-xs font-medium text-[#475569]"
            >
              Domicílio vinculado
            </label>
            <select
              id="tsk-hh"
              value={householdId}
              onChange={(e) => {
                setHouseholdId(e.target.value);
                setResidentId('');
              }}
              className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#0F172A]"
            >
              <option value="">Sem domicílio específico</option>
              {households.map((hh) => (
                <option key={hh.id} value={hh.id}>
                  {hh.familyName} ({hh.sector}, {hh.addressNumber})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tsk-res"
              className="block text-xs font-medium text-[#475569]"
            >
              Morador (opcional)
            </label>
            <select
              id="tsk-res"
              value={residentId}
              disabled={!householdId || filteredResidents.length === 0}
              onChange={(e) => setResidentId(e.target.value)}
              className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#0F172A] disabled:bg-[#F4F5F4] disabled:text-[#94A3B8]"
            >
              <option value="">Todo o domicílio</option>
              {filteredResidents.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="block text-xs font-medium text-[#475569]">
              Prioridade
            </span>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPriority('normal')}
                className={`h-11 rounded-lg border text-sm font-semibold ${
                  priority === 'normal'
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-[#DCE2E6] bg-white text-[#475569]'
                }`}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => setPriority('alta')}
                className={`h-11 rounded-lg border text-sm font-semibold ${
                  priority === 'alta'
                    ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C]'
                    : 'border-[#DCE2E6] bg-white text-[#475569]'
                }`}
              >
                Urgente
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="tsk-due"
              className="block text-xs font-medium text-[#475569]"
            >
              Prazo (opcional)
            </label>
            <input
              id="tsk-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="tabular-nums mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="tsk-notes"
            className="block text-xs font-medium text-[#475569]"
          >
            Detalhes (opcional)
          </label>
          <textarea
            id="tsk-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: Levar protocolo impresso, data do exame..."
            className="mt-1 w-full rounded-lg border border-[#DCE2E6] p-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-12 w-full items-center justify-center rounded-lg bg-[#0B5C6B] px-4 text-sm font-semibold text-white hover:bg-[#084753] disabled:opacity-50"
        >
          {saving
            ? 'Salvando...'
            : existing
              ? 'Salvar pendência'
              : 'Criar pendência'}
        </button>
      </form>
    </BottomSheet>
  );
}
