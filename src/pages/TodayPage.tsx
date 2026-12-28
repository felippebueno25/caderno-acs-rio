import { Plus } from 'lucide-react';
import { loadDemoMicroarea } from '../db/seedDemo';
import type { HouseholdSummary, Task } from '../types/models';
import { HouseholdCard } from '../components/HouseholdCard';
import { TaskItem } from '../components/TaskItem';

interface TodayPageProps {
  summaries: HouseholdSummary[];
  summaryById: Map<string, HouseholdSummary>;
  overdueCount: number;
  dueSoonCount: number;
  visitsThisMonthCount: number;
  pendingTasks: Task[];
  onOpenHousehold: (householdId: string) => void;
  onQuickVisit: (summary: HouseholdSummary) => void;
  onNewHousehold: () => void;
  onNewTask: () => void;
  onGoToMicroarea: () => void;
  onGoToTasks: () => void;
}

export function TodayPage({
  summaries,
  summaryById,
  overdueCount,
  dueSoonCount,
  visitsThisMonthCount,
  pendingTasks,
  onOpenHousehold,
  onQuickVisit,
  onNewHousehold,
  onNewTask,
  onGoToMicroarea,
  onGoToTasks,
}: TodayPageProps) {
  const priorityQueue = summaries.filter(
    (s) => s.urgency === 'overdue' || s.urgency === 'due_soon',
  );
  const topTasks = pendingTasks.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Faixa limpa de resumo */}
      <section
        aria-label="Resumo do dia"
        className="grid grid-cols-3 gap-4 border-b border-[#DCE2E6] pb-4"
      >
        <button
          type="button"
          onClick={onGoToMicroarea}
          className="text-left"
        >
          <span className="tabular-nums block text-2xl font-bold tracking-tight text-[#B91C1C]">
            {overdueCount}
          </span>
          <span className="text-xs font-medium text-[#475569]">Em atraso</span>
        </button>

        <button
          type="button"
          onClick={onGoToMicroarea}
          className="text-left"
        >
          <span className="tabular-nums block text-2xl font-bold tracking-tight text-[#B45309]">
            {dueSoonCount}
          </span>
          <span className="text-xs font-medium text-[#475569]">
            Vencem logo
          </span>
        </button>

        <div>
          <span className="tabular-nums block text-2xl font-bold tracking-tight text-[#0F172A]">
            {visitsThisMonthCount}
          </span>
          <span className="text-xs font-medium text-[#475569]">
            Visitas no mês
          </span>
        </div>
      </section>

      {summaries.length === 0 ? (
        <section className="py-6">
          <h2 className="text-base font-semibold text-[#0F172A]">
            Sua microárea está pronta para começar
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Cadastre o primeiro domicílio do seu roteiro ou carregue domicílios de exemplo para testar o fluxo.
          </p>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={onNewHousehold}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#0B5C6B] px-4 text-sm font-semibold text-white hover:bg-[#084753]"
            >
              <Plus className="h-4 w-4" />
              <span>Cadastrar domicílio</span>
            </button>
            <button
              type="button"
              onClick={() => loadDemoMicroarea()}
              className="flex min-h-[44px] items-center justify-center rounded-lg border border-[#DCE2E6] bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-[#F4F5F4]"
            >
              Carregar exemplo
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Fila priorizada de visitas */}
          <section>
            <div className="flex items-center justify-between gap-2 pb-2">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Prioridades de visita ({priorityQueue.length})
              </h2>
              <button
                type="button"
                onClick={onNewHousehold}
                className="flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-sm font-semibold text-[#0B5C6B] hover:bg-[#F4F5F4]"
              >
                <Plus className="h-4 w-4" />
                <span>Domicílio</span>
              </button>
            </div>

            {priorityQueue.length === 0 ? (
              <div className="border-y border-[#DCE2E6] py-4 text-sm text-[#15803D]">
                Todos os domicílios da microárea estão com as visitas em dia.
              </div>
            ) : (
              <div className="divide-y divide-[#DCE2E6] border-y border-[#DCE2E6]">
                {priorityQueue.map((summary) => (
                  <HouseholdCard
                    key={summary.household.id}
                    summary={summary}
                    onOpenDetail={onOpenHousehold}
                    onQuickVisit={onQuickVisit}
                  />
                ))}
              </div>
            )}

            <div className="mt-2.5">
              <button
                type="button"
                onClick={onGoToMicroarea}
                className="text-sm font-semibold text-[#0B5C6B] hover:underline"
              >
                Ver toda a microárea ({summaries.length})
              </button>
            </div>
          </section>

          {/* Pendências abertas */}
          <section>
            <div className="flex items-center justify-between gap-2 pb-2">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Pendências abertas ({pendingTasks.length})
              </h2>
              <button
                type="button"
                onClick={onNewTask}
                className="flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-sm font-semibold text-[#0B5C6B] hover:bg-[#F4F5F4]"
              >
                <Plus className="h-4 w-4" />
                <span>Pendência</span>
              </button>
            </div>

            {topTasks.length === 0 ? (
              <div className="border-y border-[#DCE2E6] py-4 text-sm text-[#475569]">
                Nenhuma pendência aberta no momento.
              </div>
            ) : (
              <div className="divide-y divide-[#DCE2E6] border-y border-[#DCE2E6]">
                {topTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    householdSummary={
                      task.householdId ? summaryById.get(task.householdId) : undefined
                    }
                    onOpenHousehold={onOpenHousehold}
                  />
                ))}
              </div>
            )}

            {pendingTasks.length > 5 && (
              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={onGoToTasks}
                  className="text-sm font-semibold text-[#0B5C6B] hover:underline"
                >
                  Ver todas as pendências ({pendingTasks.length})
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
