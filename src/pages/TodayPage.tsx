import { Check, ClipboardPlus, Home, Plus, Sparkles } from 'lucide-react';
import { toggleTaskStatus } from '../db/database';
import { loadDemoMicroarea } from '../db/seedDemo';
import { TASK_CATEGORY_MAP } from '../domain/careLines';
import { formatShortDatePtBr } from '../domain/visitSchedule';
import type { HouseholdSummary, Task } from '../types/models';
import { HouseholdCard } from '../components/HouseholdCard';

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
    <div className="space-y-5">
      {/* Painel de resumo direto, alto contraste sob sol */}
      <section
        aria-label="Resumo do dia"
        className="grid grid-cols-3 divide-x divide-slate-300 overflow-hidden rounded-xl border border-slate-300 bg-white"
      >
        <button
          type="button"
          onClick={onGoToMicroarea}
          className="flex flex-col items-start px-3.5 py-3 text-left hover:bg-slate-50"
        >
          <span className="tabular-nums text-2xl font-extrabold text-[#B91C1C]">
            {overdueCount}
          </span>
          <span className="mt-0.5 text-xs font-semibold text-slate-700">
            Em atraso
          </span>
        </button>

        <button
          type="button"
          onClick={onGoToMicroarea}
          className="flex flex-col items-start px-3.5 py-3 text-left hover:bg-slate-50"
        >
          <span className="tabular-nums text-2xl font-extrabold text-[#B45309]">
            {dueSoonCount}
          </span>
          <span className="mt-0.5 text-xs font-semibold text-slate-700">
            Vencem logo
          </span>
        </button>

        <div className="flex flex-col items-start px-3.5 py-3">
          <span className="tabular-nums text-2xl font-extrabold text-[#0B5C6B]">
            {visitsThisMonthCount}
          </span>
          <span className="mt-0.5 text-xs font-semibold text-slate-700">
            Visitas no mês
          </span>
        </div>
      </section>

      {/* Atalhos rápidos de rua */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onNewHousehold}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0B5C6B] px-3 text-sm font-bold text-white hover:bg-[#084753]"
        >
          <Plus className="h-4 w-4" />
          <span>Novo domicílio</span>
        </button>

        <button
          type="button"
          onClick={onNewTask}
          className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-sm font-bold text-slate-800 hover:bg-slate-50"
        >
          <ClipboardPlus className="h-4 w-4 text-[#0B5C6B]" />
          <span>Nova pendência</span>
        </button>
      </div>

      {/* Estado inicial sem nenhum domicílio */}
      {summaries.length === 0 ? (
        <section className="rounded-xl border border-slate-300 bg-white p-5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F3F5] text-[#0B5C6B]">
            <Home className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-lg font-bold text-slate-900">
            Sua microárea está pronta para começar
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Cadastre o primeiro domicílio da sua rua ou carregue os dados de exemplo para conhecer o fluxo.
          </p>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onNewHousehold}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0B5C6B] px-4 text-sm font-bold text-white hover:bg-[#084753]"
            >
              <Plus className="h-4 w-4" />
              <span>Cadastrar primeiro domicílio</span>
            </button>
            <button
              type="button"
              onClick={() => loadDemoMicroarea()}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Sparkles className="h-4 w-4 text-amber-600" />
              <span>Carregar exemplo</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Fila priorizada de visitas */}
          <section className="space-y-2.5">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Prioridades de visita ({priorityQueue.length})
              </h2>
              <button
                type="button"
                onClick={onGoToMicroarea}
                className="text-sm font-bold text-[#0B5C6B] hover:underline"
              >
                Ver microárea ({summaries.length})
              </button>
            </div>

            {priorityQueue.length === 0 ? (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-950">
                Todas as famílias da microárea estão com as visitas periódicas em dia.
              </div>
            ) : (
              <div className="space-y-2.5">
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
          </section>

          {/* Busca ativa e avisos urgentes */}
          <section className="space-y-2.5">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Busca ativa e avisos ({pendingTasks.length})
              </h2>
              {pendingTasks.length > 0 && (
                <button
                  type="button"
                  onClick={onGoToTasks}
                  className="text-sm font-bold text-[#0B5C6B] hover:underline"
                >
                  Ver todas
                </button>
              )}
            </div>

            {topTasks.length === 0 ? (
              <div className="rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-600">
                Nenhuma pendência aberta de SISREG, exame ou busca ativa no momento.
              </div>
            ) : (
              <div className="space-y-2">
                {topTasks.map((task) => {
                  const cat = TASK_CATEGORY_MAP[task.category];
                  const linked = task.householdId
                    ? summaryById.get(task.householdId)
                    : undefined;
                  return (
                    <div
                      key={task.id}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-300 bg-white p-3"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskStatus(task.id)}
                        aria-label={`Concluir pendência: ${task.title}`}
                        className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-slate-400 text-slate-600 hover:border-[#15803D] hover:bg-emerald-50 hover:text-[#15803D]"
                      >
                        <Check className="h-5 w-5" />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${cat.badgeClass}`}
                          >
                            {cat.shortLabel}
                          </span>
                          {task.priority === 'alta' && (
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

                        <p className="mt-1 text-sm font-bold text-slate-900">
                          {task.title}
                        </p>

                        {linked && (
                          <button
                            type="button"
                            onClick={() => onOpenHousehold(linked.household.id)}
                            className="mt-1 text-left text-xs font-semibold text-[#0B5C6B] hover:underline"
                          >
                            {linked.household.familyName} — {linked.household.sector},{' '}
                            {linked.household.addressNumber}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
