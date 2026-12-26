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

  const urgencyStyles = {
    overdue: {
      dot: 'bg-[#B91C1C]',
      text: 'text-[#B91C1C]',
    },
    due_soon: {
      dot: 'bg-[#B45309]',
      text: 'text-[#B45309]',
    },
    ok: {
      dot: 'bg-[#15803D]',
      text: 'text-[#15803D]',
    },
  }[summary.urgency];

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="-ml-2 flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#0B5C6B] hover:bg-[#F4F5F4]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </button>

        <button
          type="button"
          onClick={onEditHousehold}
          className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#DCE2E6] bg-white px-3 text-xs font-semibold text-[#0F172A] hover:bg-[#F4F5F4]"
        >
          <Edit3 className="h-3.5 w-3.5" />
          <span>Editar domicílio</span>
        </button>
      </div>

      {/* Cabeçalho do domicílio */}
      <section className="border-b border-[#DCE2E6] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${urgencyStyles.text}`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${urgencyStyles.dot}`}
            />
            <span>{formatVisitStatusHeadline(summary)}</span>
          </span>
          <span className="tabular-nums text-[#475569]">
            Meta a cada {effectiveIntervalDays} dias
          </span>
        </div>

        <h2 className="mt-2 text-xl font-bold tracking-tight text-[#0F172A]">
          {household.familyName}
        </h2>
        <p className="mt-0.5 text-base text-[#475569]">
          {household.sector}, {household.addressNumber}
        </p>

        {household.referencePoint && (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#475569]">
            <MapPin className="h-4 w-4 shrink-0 text-[#64748B]" />
            <span>{household.referencePoint}</span>
          </p>
        )}

        {primaryPhone && (
          <p className="tabular-nums mt-1 text-sm text-[#475569]">
            Contato: {formatPhonePtBr(primaryPhone)}
          </p>
        )}

        {household.notes && (
          <p className="mt-3 rounded-lg bg-[#F4F5F4] p-3 text-sm text-[#0F172A]">
            {household.notes}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onQuickVisit(summary)}
            className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#0B5C6B] px-4 text-sm font-semibold text-white hover:bg-[#084753]"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Registrar visita</span>
          </button>

          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm font-semibold text-[#0F172A] hover:bg-[#F4F5F4]"
            >
              <MessageCircle className="h-4 w-4 text-[#15803D]" />
              <span>WhatsApp</span>
            </a>
          )}

          {telUrl && (
            <a
              href={telUrl}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#DCE2E6] bg-white px-3.5 text-sm font-semibold text-[#0F172A] hover:bg-[#F4F5F4]"
            >
              <Phone className="h-4 w-4 text-[#475569]" />
              <span>Ligar</span>
            </a>
          )}
        </div>
      </section>

      {/* Moradores e Linhas de Cuidado */}
      <section>
        <div className="flex items-center justify-between pb-2">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Moradores ({residents.length})
          </h3>
          <button
            type="button"
            onClick={() => {
              setEditingResident(undefined);
              setResidentFormOpen(true);
            }}
            className="flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#0B5C6B] hover:bg-[#F4F5F4]"
          >
            <UserPlus className="h-4 w-4" />
            <span>Adicionar morador</span>
          </button>
        </div>

        {residents.length === 0 ? (
          <div className="border-y border-[#DCE2E6] py-4 text-sm text-[#475569]">
            Nenhum morador cadastrado ainda. Adicione os moradores para acompanhar as linhas de cuidado.
          </div>
        ) : (
          <div className="divide-y divide-[#DCE2E6] border-y border-[#DCE2E6]">
            {residents.map((resident) => {
              const age = calculateAgeLabel(resident.birthDate);
              const metaParts = [
                age,
                resident.birthDate
                  ? `Nasc. ${formatShortDatePtBr(resident.birthDate)}`
                  : null,
                resident.phone ? formatPhonePtBr(resident.phone) : null,
              ].filter(Boolean);

              return (
                <div key={resident.id} className="py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-[15px] font-semibold text-[#0F172A]">
                        {resident.name}
                        {resident.nickname ? ` (${resident.nickname})` : ''}
                      </h4>
                      {metaParts.length > 0 && (
                        <p className="mt-0.5 text-xs text-[#475569]">
                          {metaParts.join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingResident(resident);
                          setResidentFormOpen(true);
                        }}
                        aria-label={`Editar ${resident.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F4F5F4]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteResident(resident)}
                        aria-label={`Remover ${resident.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-[#475569] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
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
                            className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${def.badgeClass}`}
                          >
                            {def.label}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {(resident.vitacareId || resident.cns || resident.cpf) && (
                    <div className="tabular-nums mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#475569]">
                      {resident.vitacareId && (
                        <span>VitaCare {resident.vitacareId}</span>
                      )}
                      {resident.cns && <span>CNS {resident.cns}</span>}
                      {resident.cpf && <span>CPF {resident.cpf}</span>}
                    </div>
                  )}

                  {resident.notes && (
                    <p className="mt-2 text-sm text-[#475569]">
                      {resident.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Pendências vinculadas */}
      <section>
        <div className="flex items-center justify-between pb-2">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            Pendências do domicílio ({openTasks.length})
          </h3>
          <button
            type="button"
            onClick={onNewTaskForHousehold}
            className="flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[#0B5C6B] hover:bg-[#F4F5F4]"
          >
            <ClipboardPlus className="h-4 w-4" />
            <span>Nova pendência</span>
          </button>
        </div>

        {openTasks.length === 0 ? (
          <div className="border-y border-[#DCE2E6] py-4 text-sm text-[#475569]">
            Sem pendências abertas para este domicílio.
          </div>
        ) : (
          <div className="divide-y divide-[#DCE2E6] border-y border-[#DCE2E6]">
            {openTasks.map((task) => {
              const cat = TASK_CATEGORY_MAP[task.category];
              return (
                <div key={task.id} className="flex items-start gap-3 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleTaskStatus(task.id)}
                    aria-label={`Concluir ${task.title}`}
                    className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#94A3B8] text-[#475569] hover:border-[#15803D] hover:bg-[#F0FDF4] hover:text-[#15803D]"
                  >
                    <Check className="h-5 w-5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-semibold text-[#0F172A]">
                      {task.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${cat.badgeClass}`}
                      >
                        {cat.shortLabel}
                      </span>
                      {task.dueDate && (
                        <span className="tabular-nums text-[#475569]">
                          Prazo {formatShortDatePtBr(task.dueDate)}
                        </span>
                      )}
                    </div>
                    {task.notes && (
                      <p className="mt-1 text-xs text-[#475569]">
                        {task.notes}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Histórico de visitas */}
      <section>
        <h3 className="pb-2 text-sm font-semibold text-[#0F172A]">
          Histórico de visitas ({sortedVisits.length})
        </h3>

        {sortedVisits.length === 0 ? (
          <div className="border-y border-[#DCE2E6] py-4 text-sm text-[#475569]">
            Nenhuma visita registrada ainda.
          </div>
        ) : (
          <div className="divide-y divide-[#DCE2E6] border-y border-[#DCE2E6]">
            {sortedVisits.map((visit) => {
              const st = VISIT_STATUS_LABELS[visit.status];
              return (
                <div
                  key={visit.id}
                  className="flex items-start justify-between gap-2 py-3.5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-nums text-sm font-semibold text-[#0F172A]">
                        {formatShortDatePtBr(visit.date)}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[11px] font-medium ${st.badgeClass}`}
                      >
                        {st.label}
                      </span>
                      <span className="text-xs text-[#475569]">
                        {VISIT_REASON_LABELS[visit.reason]}
                      </span>
                    </div>
                    {visit.notes && (
                      <p className="mt-1 text-sm text-[#475569]">
                        {visit.notes}
                      </p>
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
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#475569] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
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
      <div className="pt-2">
        {!confirmDeleteHouse ? (
          <button
            type="button"
            onClick={() => setConfirmDeleteHouse(true)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#FECACA] bg-white px-4 text-sm font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
          >
            <Trash2 className="h-4 w-4" />
            <span>Excluir domicílio da microárea</span>
          </button>
        ) : (
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-4">
            <p className="text-sm font-semibold text-[#991B1B]">
              Confirmar exclusão de {household.familyName}?
            </p>
            <p className="mt-1 text-xs text-[#991B1B]">
              Isso removerá o domicílio, moradores, histórico de visitas e pendências vinculadas.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleDeleteHousehold}
                className="flex h-11 flex-1 items-center justify-center rounded-lg bg-[#B91C1C] text-xs font-semibold text-white hover:bg-[#991B1B]"
              >
                Excluir domicílio
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteHouse(false)}
                className="flex h-11 flex-1 items-center justify-center rounded-lg border border-[#DCE2E6] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F4F5F4]"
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
        householdLabel={`${household.familyName}, ${household.sector} ${household.addressNumber}`}
        existing={editingResident}
      />
    </div>
  );
}
