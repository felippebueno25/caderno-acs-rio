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
  const [viewStatus, setViewStatus] = useState<'pendente' | 'concluida'>('pendente');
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
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Pendências e busca ativa
          </h2>
          <p className="text-xs text-slate-600">
            Avisos de SISREG, entrega de exames, vacinas e pesagem
          </p>
        </div>

        <button
          type="button"
          onClick={onNewTask}
          className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-[#0B5C6B] px-3.5 text-sm font-bold text-white hover:bg-[#084753]"
        >
          <Plus className="h-4 w-4" />
          <span>Pendência</span>
        </button>
      </div>

      {/* Alternar Pendentes / Concluídas */}
      <div className="grid grid-cols-2 rounded-xl border border-slate-300 bg-white p-1">
        <button
          type="button"
          onClick={() => setViewStatus('pendente')}
          className={`min-h-[40px] rounded-lg text-sm font-bold transition-colors ${
            viewStatus === 'pendente'
              ? 'bg-[#0B5C6B] text-white'
              : 'text-slate-700 hover:bg-slate-50'
          }`}
        >
          Pendentes ({pendingTasks.length})
        </button>
        <button
          type="button"
          onClick={() => setViewStatus('concluida')}
          className={`min-h-[40px] rounded-lg text-sm font-bold transition-colors ${
            viewStatus === 'concluida'
              ? 'bg-[#0B5C6B] text-white'
              : 'text-slate-700 hover:bg-slate-50'
          }`}
        >
          Concluídas ({completedTasks.length})
        </button>
      </div>

      {/* Filtro por Categoria */}
      <div className="-mx-3.5 flex gap-2 overflow-x-auto px-3.5 pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className={`min-h-[36px] shrink-0 rounded-xl border px-3 text-xs font-bold ${
            selectedCategory === null
              ? 'border-[#0B5C6B] bg-[#E6F3F5] text-[#0B5C6B]'
              : 'border-slate-300 bg-white text-slate-700'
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
              className={`min-h-[36px] shrink-0 rounded-xl border px-3 text-xs font-bold ${
                active
                  ? `${cat.badgeClass} ring-2 ring-slate-900/15`
                  : 'border-slate-300 bg-white text-slate-700'
              }`}
            >
              {cat.shortLabel}
            </button>
          );
        })}
      </div>

      {filteredTasks.length === 0 ? (
        <div className="rounded-xl border border-slate-300 bg-white p-6 text-center text-sm text-slate-600">
          {viewStatus === 'pendente'
            ? 'Nenhuma pendência aberta nesta categoria.'
            : 'Nenhuma pendência concluída encontrada.'}
        </div>
      ) : (
        <div className="space-y-2.5">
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
                className={`flex items-start gap-2.5 rounded-xl border border-slate-300 bg-white p-3.5 ${
                  isDone ? 'opacity-75' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTaskStatus(task.id)}
                  aria-label={
                    isDone ? `Reabrir ${task.title}` : `Concluir ${task.title}`
                  }
                  className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 ${
                    isDone
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-400 text-slate-600 hover:border-[#15803D] hover:bg-emerald-50 hover:text-[#15803D]'
                  }`}
                >
                  {isDone ? (
                    <RotateCcw className="h-4 w-4" />
                  ) : (
                    <Check className="h-5 w-5" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${cat.badgeClass}`}
                    >
                      {cat.shortLabel}
                    </span>
                    {task.priority === 'alta' && !isDone && (
                      <span className="rounded-md border border-red-300 bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-900">
                        Urgente
                      </span>
                    )}
                    {task.dueDate && (
                      <span className="tabular-nums text-xs font-medium text-slate-600">
                        Prazo: {formatShortDatePtBr(task.dueDate)}
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-1 text-sm font-bold text-slate-900 ${
                      isDone ? 'line-through' : ''
                    }`}
                  >
                    {task.title}
                  </p>

                  {resident && (
                    <p className="mt-0.5 text-xs font-medium text-slate-700">
                      Paciente: {resident.name}
                    </p>
                  )}

                  {hhSummary && (
                    <button
                      type="button"
                      onClick={() => onOpenHousehold(hhSummary.household.id)}
                      className="mt-1 text-left text-xs font-bold text-[#0B5C6B] hover:underline"
                    >
                      {hhSummary.household.familyName} —{' '}
                      {hhSummary.household.sector},{' '}
                      {hhSummary.household.addressNumber}
                    </button>
                  )}

                  {task.notes && (
                    <p className="mt-1 text-xs text-slate-600">{task.notes}</p>
                  )}
                </div>

                <div className="flex shrink-0 flex-col gap-1">
                  {!isDone && (
                    <button
                      type="button"
                      onClick={() => onEditTask(task)}
                      aria-label={`Editar ${task.title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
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
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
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
