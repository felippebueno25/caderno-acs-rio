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
    setSaving(false);
    onSaved?.(saved);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={existing ? 'Editar pendência' : 'Nova pendência ou busca ativa'}
      subtitle="Lembretes de SISREG, entrega de exames, vacinação ou Bolsa Família"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <span className="block text-sm font-semibold text-slate-800">
            Tipo de pendência
          </span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {TASK_CATEGORIES.map((cat) => {
              const selected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                    selected
                      ? `${cat.badgeClass} ring-2 ring-slate-900/15`
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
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
            className="block text-sm font-semibold text-slate-800"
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
            className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tsk-hh"
              className="block text-sm font-semibold text-slate-800"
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
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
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
              className="block text-sm font-semibold text-slate-800"
            >
              Morador (opcional)
            </label>
            <select
              id="tsk-res"
              value={residentId}
              disabled={!householdId || filteredResidents.length === 0}
              onChange={(e) => setResidentId(e.target.value)}
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="">Toda a família</option>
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
            <span className="block text-sm font-semibold text-slate-800">
              Prioridade
            </span>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPriority('normal')}
                className={`h-11 rounded-xl border text-sm font-bold ${
                  priority === 'normal'
                    ? 'border-[#0B5C6B] bg-[#E6F3F5] text-[#0B5C6B]'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => setPriority('alta')}
                className={`h-11 rounded-xl border text-sm font-bold ${
                  priority === 'alta'
                    ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#991B1B]'
                    : 'border-slate-300 bg-white text-slate-700'
                }`}
              >
                Urgente
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="tsk-due"
              className="block text-sm font-semibold text-slate-800"
            >
              Prazo (opcional)
            </label>
            <input
              id="tsk-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="tabular-nums mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="tsk-notes"
            className="block text-sm font-semibold text-slate-800"
          >
            Detalhes (opcional)
          </label>
          <textarea
            id="tsk-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: Levar protocolo impresso, data do exame..."
            className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-[#0B5C6B] px-4 text-base font-bold text-white hover:bg-[#084753] disabled:opacity-50"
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
