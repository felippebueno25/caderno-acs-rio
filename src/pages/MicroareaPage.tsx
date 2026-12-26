import { useMemo, useState } from 'react';
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { CARE_LINES } from '../domain/careLines';
import type { CareLine, HouseholdSummary } from '../types/models';
import { HouseholdCard } from '../components/HouseholdCard';

type StatusFilter = 'todos' | 'atrasadas' | 'prioridade15';

interface MicroareaPageProps {
  summaries: HouseholdSummary[];
  onOpenHousehold: (householdId: string) => void;
  onQuickVisit: (summary: HouseholdSummary) => void;
  onNewHousehold: () => void;
}

function normalizeText(value?: string): string {
  if (!value) return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function MicroareaPage({
  summaries,
  onOpenHousehold,
  onQuickVisit,
  onNewHousehold,
}: MicroareaPageProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [selectedCareLine, setSelectedCareLine] = useState<CareLine | null>(null);
  const [showCareFilters, setShowCareFilters] = useState(false);

  const populatedCareLines = useMemo(() => {
    const counts = new Map<CareLine, number>();
    for (const s of summaries) {
      for (const line of s.careLines) {
        counts.set(line, (counts.get(line) ?? 0) + 1);
      }
    }
    return CARE_LINES.filter((line) => (counts.get(line.id) ?? 0) > 0).map(
      (line) => ({
        ...line,
        count: counts.get(line.id) ?? 0,
      }),
    );
  }, [summaries]);

  const filteredSummaries = useMemo(() => {
    const q = normalizeText(query.trim());

    return summaries.filter((s) => {
      if (statusFilter === 'atrasadas' && s.urgency !== 'overdue') return false;
      if (statusFilter === 'prioridade15' && !s.hasHighPriority) return false;
      if (selectedCareLine && !s.careLines.includes(selectedCareLine)) return false;

      if (!q) return true;

      const hhMatch =
        normalizeText(s.household.familyName).includes(q) ||
        normalizeText(s.household.sector).includes(q) ||
        normalizeText(s.household.addressNumber).includes(q) ||
        normalizeText(s.household.referencePoint).includes(q) ||
        normalizeText(s.household.phone).includes(q);

      if (hhMatch) return true;

      return s.residents.some(
        (r) =>
          normalizeText(r.name).includes(q) ||
          normalizeText(r.nickname).includes(q) ||
          normalizeText(r.cns).includes(q) ||
          normalizeText(r.cpf).includes(q) ||
          normalizeText(r.vitacareId).includes(q),
      );
    });
  }, [summaries, query, statusFilter, selectedCareLine]);

  const groupedBySector = useMemo(() => {
    const groups = new Map<string, HouseholdSummary[]>();
    for (const s of filteredSummaries) {
      const key = s.household.sector.trim() || 'Sem logradouro';
      const arr = groups.get(key) ?? [];
      arr.push(s);
      groups.set(key, arr);
    }

    return Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b, 'pt-BR'))
      .map(([sector, items]) => ({
        sector,
        items: items.sort((a, b) =>
          a.household.addressNumber.localeCompare(b.household.addressNumber, 'pt-BR', {
            numeric: true,
          }),
        ),
      }));
  }, [filteredSummaries]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[#0F172A]">
          Microárea ({summaries.length})
        </h2>

        <button
          type="button"
          onClick={onNewHousehold}
          className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0B5C6B] px-3.5 text-sm font-semibold text-white hover:bg-[#084753]"
        >
          <Plus className="h-4 w-4" />
          <span>Domicílio</span>
        </button>
      </div>

      {/* Busca instantânea */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-3 left-3.5 h-5 w-5 text-[#475569]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar morador, logradouro, CNS ou VitaCare"
          aria-label="Buscar na microárea"
          className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-[#F4F5F4] pr-10 pl-11 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:bg-white"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Limpar busca"
            className="absolute top-1 right-1 flex h-9 w-9 items-center justify-center rounded-md text-[#475569] hover:bg-[#E2E8F0]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filtros de status + botão de linhas de cuidado */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'todos', label: 'Todos' },
              { id: 'atrasadas', label: 'Em atraso' },
              { id: 'prioridade15', label: 'Prioridade 15d' },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-[#DCE2E6] bg-white text-[#475569] hover:bg-[#F4F5F4]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {populatedCareLines.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCareFilters((v) => !v)}
            aria-expanded={showCareFilters}
            className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
              selectedCareLine || showCareFilters
                ? 'border-[#0B5C6B] bg-[#E6F3F5] text-[#0B5C6B]'
                : 'border-[#DCE2E6] bg-white text-[#475569] hover:bg-[#F4F5F4]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filtros{selectedCareLine ? ' (1)' : ''}</span>
          </button>
        )}
      </div>

      {/* Linhas de cuidado com ≥ 1 domicílio (sob demanda) */}
      {(showCareFilters || selectedCareLine) && populatedCareLines.length > 0 && (
        <div
          aria-label="Filtrar por linha de cuidado"
          className="flex flex-wrap gap-1.5 border-t border-[#DCE2E6] pt-3"
        >
          {populatedCareLines.map((line) => {
            const selected = selectedCareLine === line.id;
            return (
              <button
                key={line.id}
                type="button"
                onClick={() =>
                  setSelectedCareLine((prev) =>
                    prev === line.id ? null : line.id,
                  )
                }
                className={`tabular-nums flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                  selected
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-[#DCE2E6] bg-[#F4F5F4] text-[#334155] hover:bg-[#E2E8F0]'
                }`}
              >
                <span>{line.shortLabel}</span>
                <span className="opacity-75">{line.count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Lista agrupada por logradouro */}
      {groupedBySector.length === 0 ? (
        <div className="border-y border-[#DCE2E6] py-8 text-center">
          <p className="text-sm font-medium text-[#475569]">
            Nenhum domicílio encontrado com esses filtros.
          </p>
          {(query || statusFilter !== 'todos' || selectedCareLine) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('todos');
                setSelectedCareLine(null);
              }}
              className="mt-3 text-sm font-semibold text-[#0B5C6B] hover:underline"
            >
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6 pt-1">
          {groupedBySector.map((group) => (
            <section key={group.sector}>
              <div className="flex items-baseline justify-between border-b border-[#0F172A]/15 pb-1.5">
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  {group.sector}
                </h3>
                <span className="tabular-nums text-xs text-[#475569]">
                  {group.items.length}{' '}
                  {group.items.length === 1 ? 'domicílio' : 'domicílios'}
                </span>
              </div>

              <div className="divide-y divide-[#DCE2E6] border-b border-[#DCE2E6]">
                {group.items.map((summary) => (
                  <HouseholdCard
                    key={summary.household.id}
                    summary={summary}
                    onOpenDetail={onOpenHousehold}
                    onQuickVisit={onQuickVisit}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
