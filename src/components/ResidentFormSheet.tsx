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
    setSaving(false);
    onSaved?.(saved);
    onClose();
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
              className="block text-sm font-semibold text-slate-800"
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
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div>
            <label
              htmlFor="res-nick"
              className="block text-sm font-semibold text-slate-800"
            >
              Apelido
            </label>
            <input
              id="res-nick"
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Ex.: Dona Neuza"
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="res-birth"
              className="block text-sm font-semibold text-slate-800"
            >
              Nascimento
            </label>
            <input
              id="res-birth"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="tabular-nums mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="res-phone"
              className="block text-sm font-semibold text-slate-800"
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
              className="tabular-nums mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          <div>
            <span className="block text-sm font-semibold text-slate-800">
              Linhas de cuidado — Prioridade quinzenal (15 dias)
            </span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {highPriorityLines.map((line) => {
                const selected = careLines.includes(line.id);
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => toggleCareLine(line.id)}
                    className={`flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      selected
                        ? `${line.badgeClass} ring-2 ring-slate-900/15`
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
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
            <span className="block text-sm font-semibold text-slate-800">
              Acompanhamento regular (30 dias)
            </span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {regularLines.map((line) => {
                const selected = careLines.includes(line.id);
                return (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => toggleCareLine(line.id)}
                    className={`flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      selected
                        ? `${line.badgeClass} ring-2 ring-slate-900/15`
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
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
            className="block text-sm font-semibold text-slate-800"
          >
            Anotações clínicas ou de acompanhamento
          </label>
          <textarea
            id="res-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: 32 semanas de pré-natal, toma losartana, verificar vacina..."
            className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => setShowSusFields((v) => !v)}
            className="flex min-h-[44px] w-full items-center justify-between px-3.5 py-2 text-left text-sm font-semibold text-slate-700"
          >
            <span>Dados opcionais do SUS (VitaCare, CNS, CPF)</span>
            {showSusFields ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showSusFields && (
            <div className="space-y-3 border-t border-slate-200 p-3.5">
              <div>
                <label
                  htmlFor="res-vitacare"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Nº Prontuário VitaCare
                </label>
                <input
                  id="res-vitacare"
                  type="text"
                  value={vitacareId}
                  onChange={(e) => setVitacareId(e.target.value)}
                  placeholder="Ex.: CF-40291"
                  className="tabular-nums mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="res-cns"
                    className="block text-xs font-semibold text-slate-700"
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
                    className="tabular-nums mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="res-cpf"
                    className="block text-xs font-semibold text-slate-700"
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
                    className="tabular-nums mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex h-12 w-full items-center justify-center rounded-xl bg-[#0B5C6B] px-4 text-base font-bold text-white hover:bg-[#084753] disabled:opacity-50"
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
