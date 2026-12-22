import { useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  ClipboardPlus,
  Edit3,
  MapPin,
  MessageCircle,
  Phone,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  deleteHouseholdCascade,
  deleteResidentCascade,
  deleteVisit,
  toggleTaskStatus,
} from '../db/database';
import {
  CARE_LINE_MAP,
  TASK_CATEGORY_MAP,
  VISIT_REASON_LABELS,
  VISIT_STATUS_LABELS,
} from '../domain/careLines';
import {
  calculateAgeLabel,
  formatShortDatePtBr,
  formatVisitStatusHeadline,
} from '../domain/visitSchedule';
import type {
  HouseholdSummary,
  Resident,
  Task,
  Visit,
} from '../types/models';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  formatPhonePtBr,
} from '../utils/phone';
import { ResidentFormSheet } from '../components/ResidentFormSheet';

interface HouseholdDetailPageProps {
  summary: HouseholdSummary;
  householdVisits: Visit[];
  householdTasks: Task[];
  onBack: () => void;
  onQuickVisit: (summary: HouseholdSummary) => void;
  onEditHousehold: () => void;
  onNewTaskForHousehold: () => void;
}

export function HouseholdDetailPage({
  summary,
  householdVisits,
  householdTasks,
  onBack,
  onQuickVisit,
  onEditHousehold,
  onNewTaskForHousehold,
}: HouseholdDetailPageProps) {
  const { household, residents, effectiveIntervalDays } = summary;
  const [residentFormOpen, setResidentFormOpen] = useState(false);
  const [editingResident, setEditingResident] = useState<Resident | undefined>(
    undefined,
  );
  const [confirmDeleteHouse, setConfirmDeleteHouse] = useState(false);

  const primaryPhone =
    household.phone || residents.find((r) => Boolean(r.phone))?.phone;
  const waUrl = buildWhatsAppUrl(primaryPhone);
  const telUrl = buildTelUrl(primaryPhone);

  const sortedVisits = [...householdVisits].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  const openTasks = householdTasks.filter((t) => t.status === 'pendente');

  const handleDeleteHousehold = async () => {
    await deleteHouseholdCascade(household.id);
    onBack();
  };

  const handleDeleteResident = async (resident: Resident) => {
    if (
      !window.confirm(
        `Remover ${resident.name} deste domicílio? Esta ação não pode ser desfeita.`,
      )
    ) {
      return;
    }
    await deleteResidentCascade(resident.id);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-sm font-bold text-[#0B5C6B] hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </button>

        <button
          type="button"
          onClick={onEditHousehold}
          className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800 hover:bg-slate-50"
        >
          <Edit3 className="h-3.5 w-3.5" />
          <span>Editar casa</span>
        </button>
      </div>

      {/* Ficha principal do domicílio */}
      <section className="rounded-xl border border-slate-300 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${
              summary.urgency === 'overdue'
                ? 'border-red-300 bg-red-50 text-red-900'
                : summary.urgency === 'due_soon'
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900'
            }`}
          >
            {formatVisitStatusHeadline(summary)}
          </span>
          <span className="tabular-nums text-xs font-semibold text-slate-600">
            Meta: a cada {effectiveIntervalDays} dias
          </span>
        </div>

        <h2 className="mt-2 text-xl font-extrabold text-slate-900">
          {household.familyName}
        </h2>
        <p className="text-base font-semibold text-slate-700">
          {household.sector}, {household.addressNumber}
        </p>

        {household.referencePoint && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
            <MapPin className="h-4 w-4 shrink-0 text-slate-500" />
            <span>{household.referencePoint}</span>
          </p>
        )}

        {primaryPhone && (
          <p className="tabular-nums mt-1 text-sm font-medium text-slate-700">
            Contato: {formatPhonePtBr(primaryPhone)}
          </p>
        )}

        {household.notes && (
          <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-sm text-slate-700">
            {household.notes}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onQuickVisit(summary)}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B5C6B] px-4 text-sm font-bold text-white hover:bg-[#084753]"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Registrar visita</span>
          </button>

          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-emerald-400 bg-emerald-50 px-3.5 text-sm font-bold text-emerald-900 hover:bg-emerald-100"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          )}

          {telUrl && (
            <a
              href={telUrl}
              className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              <Phone className="h-4 w-4" />
              <span>Ligar</span>
            </a>
          )}
        </div>
      </section>

      {/* Moradores e Linhas de Cuidado */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Moradores ({residents.length})
          </h3>
          <button
            type="button"
            onClick={() => {
              setEditingResident(undefined);
              setResidentFormOpen(true);
            }}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-[#0B5C6B] hover:bg-slate-50"
          >
            <UserPlus className="h-4 w-4" />
            <span>Adicionar morador</span>
          </button>
        </div>

        {residents.length === 0 ? (
          <div className="rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-600">
            Nenhum morador cadastrado ainda. Adicione os integrantes da família para acompanhar gestantes, crianças, hipertensos ou diabéticos.
          </div>
        ) : (
          <div className="space-y-2.5">
            {residents.map((resident) => {
              const age = calculateAgeLabel(resident.birthDate);
              return (
                <div
                  key={resident.id}
                  className="rounded-xl border border-slate-300 bg-white p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-base font-bold text-slate-900">
                        {resident.name}
                        {resident.nickname ? ` (${resident.nickname})` : ''}
                      </h4>
                      <p className="text-xs font-medium text-slate-600">
                        {[
                          age,
                          resident.birthDate
                            ? `Nasc.: ${formatShortDatePtBr(resident.birthDate)}`
                            : null,
                          resident.phone
                            ? formatPhonePtBr(resident.phone)
                            : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingResident(resident);
                          setResidentFormOpen(true);
                        }}
                        aria-label={`Editar ${resident.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteResident(resident)}
                        aria-label={`Remover ${resident.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {resident.careLines.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {resident.careLines.map((lineId) => {
                        const def = CARE_LINE_MAP[lineId];
                        if (!def) return null;
                        return (
                          <span
                            key={lineId}
                            className={`rounded-md border px-2 py-0.5 text-xs font-bold ${def.badgeClass}`}
                          >
                            {def.label}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {(resident.vitacareId || resident.cns || resident.cpf) && (
                    <div className="tabular-nums mt-2 flex flex-wrap gap-x-3 gap-y-1 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
                      {resident.vitacareId && (
                        <span>VitaCare: {resident.vitacareId}</span>
                      )}
                      {resident.cns && <span>CNS: {resident.cns}</span>}
                      {resident.cpf && <span>CPF: {resident.cpf}</span>}
                    </div>
                  )}

                  {resident.notes && (
                    <p className="mt-2 text-sm text-slate-700">{resident.notes}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Pendências vinculadas */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">
            Pendências da família ({openTasks.length})
          </h3>
          <button
            type="button"
            onClick={onNewTaskForHousehold}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-[#0B5C6B] hover:bg-slate-50"
          >
            <ClipboardPlus className="h-4 w-4" />
            <span>Nova pendência</span>
          </button>
        </div>

        {openTasks.length === 0 ? (
          <div className="rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-600">
            Sem pendências abertas para este domicílio.
          </div>
        ) : (
          <div className="space-y-2">
            {openTasks.map((task) => {
              const cat = TASK_CATEGORY_MAP[task.category];
              return (
                <div
                  key={task.id}
                  className="flex items-start gap-2.5 rounded-xl border border-slate-300 bg-white p-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleTaskStatus(task.id)}
                    aria-label={`Concluir ${task.title}`}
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
                      {task.dueDate && (
                        <span className="tabular-nums text-xs text-slate-600">
                          Prazo: {formatShortDatePtBr(task.dueDate)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {task.title}
                    </p>
                    {task.notes && (
                      <p className="mt-0.5 text-xs text-slate-600">{task.notes}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Histórico de visitas */}
      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-slate-900">
          Histórico de visitas ({sortedVisits.length})
        </h3>

        {sortedVisits.length === 0 ? (
          <div className="rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-600">
            Nenhuma visita registrada ainda.
          </div>
        ) : (
          <div className="space-y-2">
            {sortedVisits.map((visit) => {
              const st = VISIT_STATUS_LABELS[visit.status];
              return (
                <div
                  key={visit.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-300 bg-white p-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-nums text-sm font-bold text-slate-900">
                        {formatShortDatePtBr(visit.date)}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${st.badgeClass}`}
                      >
                        {st.label}
                      </span>
                      <span className="text-xs font-medium text-slate-600">
                        {VISIT_REASON_LABELS[visit.reason]}
                      </span>
                    </div>
                    {visit.notes && (
                      <p className="mt-1 text-sm text-slate-700">{visit.notes}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm('Apagar este registro de visita?')) {
                        deleteVisit(visit.id);
                      }
                    }}
                    aria-label="Apagar registro de visita"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Exclusão segura */}
      <div className="border-t border-slate-300 pt-4">
        {!confirmDeleteHouse ? (
          <button
            type="button"
            onClick={() => setConfirmDeleteHouse(true)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-red-300 bg-white px-4 text-sm font-bold text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            <span>Excluir domicílio da microárea</span>
          </button>
        ) : (
          <div className="rounded-xl border border-red-300 bg-red-50 p-3.5">
            <p className="text-sm font-bold text-red-950">
              Confirmar exclusão de {household.familyName}?
            </p>
            <p className="mt-1 text-xs text-red-900">
              Isso removerá o domicílio, moradores, histórico de visitas e pendências vinculadas.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleDeleteHousehold}
                className="flex h-10 flex-1 items-center justify-center rounded-lg bg-red-700 text-xs font-bold text-white hover:bg-red-800"
              >
                Sim, excluir tudo
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteHouse(false)}
                className="flex h-10 flex-1 items-center justify-center rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </div>

      <ResidentFormSheet
        open={residentFormOpen}
        onClose={() => setResidentFormOpen(false)}
        householdId={household.id}
        householdLabel={`${household.familyName} — ${household.sector}, ${household.addressNumber}`}
        existing={editingResident}
      />
    </div>
  );
}
