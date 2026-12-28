import { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { saveResident } from '../db/database';
import { CARE_LINES } from '../domain/careLines';
import type { CareLine, Resident } from '../types/models';
import { BottomSheet } from './BottomSheet';

interface ResidentFormSheetProps {
  open: boolean;
  onClose: () => void;
  householdId: string;
  householdLabel?: string;
  existing?: Resident;
  onSaved?: (resident: Resident) => void;
}

export function ResidentFormSheet({
  open,
  onClose,
  householdId,
  householdLabel,
  existing,
  onSaved,
}: ResidentFormSheetProps) {
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [careLines, setCareLines] = useState<CareLine[]>([]);
  const [vitacareId, setVitacareId] = useState('');
  const [cns, setCns] = useState('');
  const [cpf, setCpf] = useState('');
  const [notes, setNotes] = useState('');
  const [showSusFields, setShowSusFields] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (existing) {
      setName(existing.name);
      setNickname(existing.nickname ?? '');
      setBirthDate(existing.birthDate ?? '');
      setPhone(existing.phone ?? '');
      setCareLines(existing.careLines);
      setVitacareId(existing.vitacareId ?? '');
      setCns(existing.cns ?? '');
      setCpf(existing.cpf ?? '');
      setNotes(existing.notes ?? '');
      setShowSusFields(Boolean(existing.vitacareId || existing.cns || existing.cpf));
    } else {
      setName('');
      setNickname('');
      setBirthDate('');
      setPhone('');
      setCareLines([]);
      setVitacareId('');
      setCns('');
      setCpf('');
      setNotes('');
      setShowSusFields(false);
    }
  }, [open, existing]);

  const toggleCareLine = (id: CareLine) => {
    setCareLines((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setSaving(true);
      const saved = await saveResident(
        {
          householdId,
          name,
          nickname,
          birthDate,
          phone,
          careLines,
          vitacareId,
          cns,
          cpf,
          notes,
        },
        existing?.id,
      );
      onSaved?.(saved);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const highPriorityLines = CARE_LINES.filter((c) => c.highPriority);
  const regularLines = CARE_LINES.filter((c) => !c.highPriority);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={existing ? 'Editar morador' : 'Adicionar morador'}
      subtitle={householdLabel}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="res-name"
              className="block text-xs font-medium text-[#475569]"
            >
              Nome do morador *
            </label>
            <input
              id="res-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome completo"
              className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A] placeholder:text-[#64748B]"
            />
          </div>

          <div>
            <label
              htmlFor="res-nick"
              className="block text-xs font-medium text-[#475569]"
            >
              Apelido
            </label>
            <input
              id="res-nick"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Ex.: Dona Neuza"
              className="mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A] placeholder:text-[#64748B]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="res-birth"
              className="block text-xs font-medium text-[#475569]"
            >
              Nascimento
            </label>
            <input
              id="res-birth"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="tabular-nums mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label
              htmlFor="res-phone"
              className="block text-xs font-medium text-[#475569]"
            >
              Celular / WhatsApp
            </label>
            <input
              id="res-phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(21) 99999-9999"
              className="tabular-nums mt-1 h-11 w-full rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A] placeholder:text-[#64748B]"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <span className="block text-xs font-medium text-[#475569]">
              Linhas de cuidado prioritárias (15 dias)
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {highPriorityLines.map((line) => {
                const selected = careLines.includes(line.id);
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => toggleCareLine(line.id)}
                    className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-[#DCE2E6] bg-[#F4F5F4] text-[#334155] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                    <span>{line.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-[#475569]">
              Acompanhamento regular (30 dias)
            </span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {regularLines.map((line) => {
                const selected = careLines.includes(line.id);
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => toggleCareLine(line.id)}
                    className={`flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-[#DCE2E6] bg-[#F4F5F4] text-[#334155] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {selected && <Check className="h-3.5 w-3.5" />}
                    <span>{line.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="res-notes"
            className="block text-xs font-medium text-[#475569]"
          >
            Anotações clínicas ou de acompanhamento
          </label>
          <textarea
            id="res-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: 32 semanas de pré-natal, toma losartana, verificar vacina..."
            className="mt-1 w-full rounded-lg border border-[#DCE2E6] p-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B]"
          />
        </div>

        <div className="border-t border-[#DCE2E6] pt-2">
          <button
            type="button"
            onClick={() => setShowSusFields((v) => !v)}
            className="flex min-h-[44px] w-full items-center justify-between text-left text-xs font-semibold text-[#475569] hover:text-[#0F172A]"
          >
            <span>Dados opcionais do SUS (VitaCare, CNS, CPF)</span>
            {showSusFields ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showSusFields && (
            <div className="space-y-3 pt-2">
              <div>
                <label
                  htmlFor="res-vitacare"
                  className="block text-xs font-medium text-[#475569]"
                >
                  Prontuário VitaCare
                </label>
                <input
                  id="res-vitacare"
                  type="text"
                  value={vitacareId}
                  onChange={(e) => setVitacareId(e.target.value)}
                  placeholder="Ex.: CF-40291"
                  className="tabular-nums mt-1 h-10 w-full rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="res-cns"
                    className="block text-xs font-medium text-[#475569]"
                  >
                    Cartão SUS (CNS)
                  </label>
                  <input
                    id="res-cns"
                    type="text"
                    inputMode="numeric"
                    value={cns}
                    onChange={(e) => setCns(e.target.value)}
                    placeholder="15 dígitos"
                    className="tabular-nums mt-1 h-10 w-full rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-cpf"
                    className="block text-xs font-medium text-[#475569]"
                  >
                    CPF
                  </label>
                  <input
                    id="res-cpf"
                    type="text"
                    inputMode="numeric"
                    value={cpf}
                    onChange={(e) => setCpf(e.target.value)}
                    placeholder="000.000.000-00"
                    className="tabular-nums mt-1 h-10 w-full rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#0F172A]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-12 w-full items-center justify-center rounded-lg bg-[#0B5C6B] px-4 text-sm font-semibold text-white hover:bg-[#084753] disabled:opacity-50"
        >
          {saving
            ? 'Salvando...'
            : existing
              ? 'Salvar morador'
              : 'Adicionar morador'}
        </button>
      </form>
    </BottomSheet>
  );
}
