import { useState } from 'react';
import { Plus } from 'lucide-react';
import { deleteTask } from '../db/database';
import { TASK_CATEGORIES } from '../domain/careLines';
import type {
  HouseholdSummary,
  Resident,
  Task,
  TaskCategory,
} from '../types/models';
import { TaskItem } from '../components/TaskItem';

interface TasksPageProps {
  pendingTasks: Task[];
  completedTasks: Task[];
  summaryById: Map<string, HouseholdSummary>;
  residentById: Map<string, Resident>;
  onNewTask: () => void;
  onEditTask: (task: Task) => void;
  onOpenHousehold: (householdId: string) => void;
}

export function TasksPage({
  pendingTasks,
  completedTasks,
  summaryById,
  residentById,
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

  const activeList = viewStatus === 'pendente' ? pendingTasks : completedTasks;
  const filteredTasks = selectedCategory
    ? activeList.filter((t) => t.category === selectedCategory)
    : activeList;

  const handleDeleteTask = (task: Task) => {
    if (window.confirm('Excluir esta pendência?')) {
      void deleteTask(task.id);
    }
  };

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
          {filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              householdSummary={
                task.householdId ? summaryById.get(task.householdId) : undefined
              }
              resident={
                task.residentId ? residentById.get(task.residentId) : undefined
              }
              onOpenHousehold={onOpenHousehold}
              onEdit={onEditTask}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}
