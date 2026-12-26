import { useState } from 'react';
import { Check, Edit3, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { deleteTask, toggleTaskStatus } from '../db/database';
import { TASK_CATEGORIES, TASK_CATEGORY_MAP } from '../domain/careLines';
import { formatShortDatePtBr } from '../domain/visitSchedule';
import type {
  HouseholdSummary,
  Resident,
  Task,
  TaskCategory,
} from '../types/models';

interface TasksPageProps {
  pendingTasks: Task[];
  completedTasks: Task[];
  summaryById: Map<string, HouseholdSummary>;
  residents: Resident[];
  onNewTask: () => void;
  onEditTask: (task: Task) => void;
  onOpenHousehold: (householdId: string) => void;
}

export function TasksPage({
  pendingTasks,
  completedTasks,
  summaryById,
  residents,
  onNewTask,
  onEditTask,
  onOpenHousehold,
}: TasksPageProps) {
  const [viewStatus, setViewStatus] = useState<'pendente' | 'concluida'>(
    'pendente',
  );
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory | null>(
    null,
  );

  const residentMap = new Map(residents.map((r) => [r.id, r]));
  const activeList = viewStatus === 'pendente' ? pendingTasks : completedTasks;
  const filteredTasks = selectedCategory
    ? activeList.filter((t) => t.category === selectedCategory)
    : activeList;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[#0F172A]">Pendências</h2>

        <button
          type="button"
          onClick={onNewTask}
          className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0B5C6B] px-3.5 text-sm font-semibold text-white hover:bg-[#084753]"
        >
          <Plus className="h-4 w-4" />
          <span>Pendência</span>
        </button>
      </div>

      {/* Alternar Pendentes / Concluídas */}
      <div className="flex gap-6 border-b border-[#DCE2E6]">
        <button
          type="button"
          onClick={() => setViewStatus('pendente')}
          className={`min-h-[42px] border-b-2 text-sm font-semibold transition-colors ${
            viewStatus === 'pendente'
              ? 'border-[#0B5C6B] text-[#0B5C6B]'
              : 'border-transparent text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          Pendentes ({pendingTasks.length})
        </button>
        <button
          type="button"
          onClick={() => setViewStatus('concluida')}
          className={`min-h-[42px] border-b-2 text-sm font-semibold transition-colors ${
            viewStatus === 'concluida'
              ? 'border-[#0B5C6B] text-[#0B5C6B]'
              : 'border-transparent text-[#475569] hover:text-[#0F172A]'
          }`}
        >
          Concluídas ({completedTasks.length})
        </button>
      </div>

      {/* Filtro por Categoria */}
      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className={`min-h-[36px] shrink-0 rounded-lg border px-3 text-xs font-semibold ${
            selectedCategory === null
              ? 'border-[#0F172A] bg-[#0F172A] text-white'
              : 'border-[#DCE2E6] bg-white text-[#475569]'
          }`}
        >
          Todas
        </button>
        {TASK_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() =>
                setSelectedCategory((prev) => (prev === cat.id ? null : cat.id))
              }
              className={`min-h-[36px] shrink-0 rounded-lg border px-3 text-xs font-medium ${
                active
                  ? 'border-[#0F172A] bg-[#0F172A] text-white'
                  : 'border-[#DCE2E6] bg-[#F4F5F4] text-[#334155]'
              }`}
            >
              {cat.shortLabel}
            </button>
          );
        })}
      </div>

      {filteredTasks.length === 0 ? (
        <div className="border-y border-[#DCE2E6] py-8 text-center text-sm text-[#475569]">
          {viewStatus === 'pendente'
            ? 'Nenhuma pendência aberta nesta categoria.'
            : 'Nenhuma pendência concluída encontrada.'}
        </div>
      ) : (
        <div className="divide-y divide-[#DCE2E6] border-y border-[#DCE2E6]">
          {filteredTasks.map((task) => {
            const cat = TASK_CATEGORY_MAP[task.category];
            const hhSummary = task.householdId
              ? summaryById.get(task.householdId)
              : undefined;
            const resident = task.residentId
              ? residentMap.get(task.residentId)
              : undefined;
            const isDone = task.status === 'concluida';

            return (
              <div
                key={task.id}
                className={`flex items-start gap-3 py-3.5 ${
                  isDone ? 'opacity-65' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTaskStatus(task.id)}
                  aria-label={
                    isDone ? `Reabrir ${task.title}` : `Concluir ${task.title}`
                  }
                  className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border ${
                    isDone
                      ? 'border-[#15803D] bg-[#15803D] text-white'
                      : 'border-[#94A3B8] text-[#475569] hover:border-[#15803D] hover:bg-[#F0FDF4] hover:text-[#15803D]'
                  }`}
                >
                  {isDone ? (
                    <RotateCcw className="h-4 w-4" />
                  ) : (
                    <Check className="h-5 w-5" />
                  )}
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
                      <span className="font-semibold text-[#B91C1C]">
                        Urgente
                      </span>
                    )}
                    {task.dueDate && (
                      <span className="tabular-nums text-[#475569]">
                        Prazo {formatShortDatePtBr(task.dueDate)}
                      </span>
                    )}
                  </div>

                  {resident && (
                    <p className="mt-1 text-xs text-[#475569]">
                      Morador: {resident.name}
                    </p>
                  )}

                  {hhSummary && (
                    <button
                      type="button"
                      onClick={() => onOpenHousehold(hhSummary.household.id)}
                      className="mt-1 text-left text-xs font-semibold text-[#0B5C6B] hover:underline"
                    >
                      {hhSummary.household.familyName},{' '}
                      {hhSummary.household.sector}{' '}
                      {hhSummary.household.addressNumber}
                    </button>
                  )}

                  {task.notes && (
                    <p className="mt-1 text-xs text-[#475569]">{task.notes}</p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  {!isDone && (
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Editar ${task.title}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F4F5F4]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Excluir esta pendência?')) {
                        deleteTask(task.id);
                      }
                    }}
                    aria-label={`Excluir ${task.title}`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
