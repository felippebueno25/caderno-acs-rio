import { Check, Edit3, RotateCcw, Trash2 } from 'lucide-react';
import { toggleTaskStatus } from '../db/database';
import { TASK_CATEGORY_MAP } from '../domain/careLines';
import { formatShortDatePtBr } from '../domain/visitSchedule';
import type { HouseholdSummary, Resident, Task } from '../types/models';

interface TaskItemProps {
  task: Task;
  householdSummary?: HouseholdSummary;
  resident?: Resident;
  onOpenHousehold?: (householdId: string) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export function TaskItem({
  task,
  householdSummary,
  resident,
  onOpenHousehold,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const cat = TASK_CATEGORY_MAP[task.category];
  const isDone = task.status === 'concluida';

  return (
    <div className={`flex items-start gap-3 py-3.5 ${isDone ? 'opacity-65' : ''}`}>
      <button
        type="button"
        onClick={() => toggleTaskStatus(task.id)}
        aria-label={isDone ? `Reabrir ${task.title}` : `Concluir ${task.title}`}
        className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border ${
          isDone
            ? 'border-[#15803D] bg-[#15803D] text-white'
            : 'border-[#94A3B8] text-[#475569] hover:border-[#15803D] hover:bg-[#F0FDF4] hover:text-[#15803D]'
        }`}
      >
        {isDone ? <RotateCcw className="h-4 w-4" /> : <Check className="h-5 w-5" />}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`text-[15px] font-semibold text-[#0F172A] ${
            isDone ? 'line-through' : ''
          }`}
        >
          {task.title}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${cat.badgeClass}`}
          >
            {cat.shortLabel}
          </span>
          {task.priority === 'alta' && !isDone && (
            <span className="font-semibold text-[#B91C1C]">Urgente</span>
          )}
          {task.dueDate && (
            <span className="tabular-nums text-[#475569]">
              Prazo {formatShortDatePtBr(task.dueDate)}
            </span>
          )}
        </div>

        {resident && (
          <p className="mt-1 text-xs text-[#475569]">Morador: {resident.name}</p>
        )}

        {householdSummary && onOpenHousehold && (
          <button
            type="button"
            onClick={() => onOpenHousehold(householdSummary.household.id)}
            className="mt-1 text-left text-xs font-semibold text-[#0B5C6B] hover:underline"
          >
            {householdSummary.household.familyName},{' '}
            {householdSummary.household.sector}{' '}
            {householdSummary.household.addressNumber}
          </button>
        )}

        {task.notes && <p className="mt-1 text-xs text-[#475569]">{task.notes}</p>}
      </div>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 items-center gap-0.5">
          {!isDone && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label={`Editar ${task.title}`}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F4F5F4]"
            >
              <Edit3 className="h-4 w-4" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label={`Excluir ${task.title}`}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
