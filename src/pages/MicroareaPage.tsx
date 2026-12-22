import { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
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

  const careLineCounts = useMemo(() => {
    const counts = new Map<CareLine, number>();
    for (const s of summaries) {
      for (const line of s.careLines) {
        counts.set(line, (counts.get(line) ?? 0) + 1);
      }
    }
    return counts;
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
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Microárea ({summaries.length}{' '}
            {summaries.length === 1 ? 'domicílio' : 'domicílios'})
          </h2>
          <p className="text-xs text-slate-600">
            Agrupado por rua, beco ou bloco para facilitar seu roteiro
          </p>
        </div>

        <button
          type="button"
          onClick={onNewHousehold}
          className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-[#0B5C6B] px-3.5 text-sm font-bold text-white hover:bg-[#084753]"
        >
          <Plus className="h-4 w-4" />
          <span>Domicílio</span>
        </button>
      </div>

      {/* Busca instantânea */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-3.5 left-3.5 h-5 w-5 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar morador, rua, beco, CNS ou VitaCare..."
          aria-label="Buscar na microárea"
          className="h-12 w-full rounded-xl border border-slate-300 bg-white pr-10 pl-11 text-base text-slate-900 placeholder:text-slate-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Limpar busca"
            className="absolute top-1.5 right-1.5 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filtros de status */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'todos', label: 'Todos' },
            { id: 'atrasadas', label: 'Em atraso' },
            { id: 'prioridade15', label: 'Prioridade 15 dias' },
          ] as { id: StatusFilter; label: string }[]
        ).map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[38px] rounded-xl border px-3.5 text-xs font-bold transition-colors ${
                active
                  ? 'border-[#0B5C6B] bg-[#0B5C6B] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Filtros por Linha de Cuidado SMS-Rio */}
      <div
        aria-label="Filtrar por linha de cuidado"
        className="-mx-3.5 flex gap-2 overflow-x-auto px-3.5 pb-1"
      >
        {CARE_LINES.map((line) => {
          const count = careLineCounts.get(line.id) ?? 0;
          const selected = selectedCareLine === line.id;
          return (
            <button
              key={line.id}
              type="button"
              onClick={() =>
                setSelectedCareLine((prev) => (prev === line.id ? null : line.id))
              }
              className={`tabular-nums flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors ${
                selected
                  ? `${line.badgeClass} ring-2 ring-slate-900/20`
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{line.shortLabel}</span>
              <span className="rounded bg-black/8 px-1.5 py-0.5 text-[11px]">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Lista agrupada por setor/logradouro */}
      {groupedBySector.length === 0 ? (
        <div className="rounded-xl border border-slate-300 bg-white p-6 text-center">
          <p className="text-sm font-semibold text-slate-800">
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
              className="mt-3 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
            >
              Limpar filtros
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {groupedBySector.map((group) => (
            <section key={group.sector} className="space-y-2">
              <div className="flex items-baseline justify-between border-b border-slate-300 pb-1">
                <h3 className="text-sm font-extrabold text-slate-800">
                  {group.sector}
                </h3>
                <span className="tabular-nums text-xs font-semibold text-slate-600">
                  {group.items.length}{' '}
                  {group.items.length === 1 ? 'casa' : 'casas'}
                </span>
              </div>

              <div className="space-y-2.5">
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
