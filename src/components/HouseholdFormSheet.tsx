import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { saveHousehold } from '../db/database';
import type { Household } from '../types/models';
import { BottomSheet } from './BottomSheet';

interface HouseholdFormSheetProps {
  open: boolean;
  onClose: () => void;
  existing?: Household;
  knownSectors: string[];
  onSaved?: (household: Household) => void;
}

export function HouseholdFormSheet({
  open,
  onClose,
  existing,
  knownSectors,
  onSaved,
}: HouseholdFormSheetProps) {
  const [sector, setSector] = useState('');
  const [addressNumber, setAddressNumber] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [referencePoint, setReferencePoint] = useState('');
  const [phone, setPhone] = useState('');
  const [customInterval, setCustomInterval] = useState('');
  const [notes, setNotes] = useState('');
  const [showExtra, setShowExtra] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (existing) {
      setSector(existing.sector);
      setAddressNumber(existing.addressNumber);
      setFamilyName(existing.familyName);
      setReferencePoint(existing.referencePoint ?? '');
      setPhone(existing.phone ?? '');
      setCustomInterval(
        existing.customIntervalDays ? String(existing.customIntervalDays) : '',
      );
      setNotes(existing.notes ?? '');
      setShowExtra(Boolean(existing.customIntervalDays || existing.notes));
    } else {
      setSector('');
      setAddressNumber('');
      setFamilyName('');
      setReferencePoint('');
      setPhone('');
      setCustomInterval('');
      setNotes('');
      setShowExtra(false);
    }
  }, [open, existing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sector.trim() || !familyName.trim()) return;
    setSaving(true);
    const parsedInterval = customInterval.trim()
      ? Number(customInterval)
      : undefined;

    const saved = await saveHousehold(
      {
        sector,
        addressNumber: addressNumber.trim() || 'S/N',
        familyName,
        referencePoint,
        phone,
        customIntervalDays:
          parsedInterval && parsedInterval >= 1 ? parsedInterval : undefined,
        notes,
      },
      existing?.id,
    );
    setSaving(false);
    onSaved?.(saved);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={existing ? 'Editar domicílio' : 'Novo domicílio'}
      subtitle="Apenas logradouro e identificação da família são obrigatórios"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor="hh-sector"
            className="block text-sm font-semibold text-slate-800"
          >
            Rua, Beco, Viela ou Bloco *
          </label>
          <input
            id="hh-sector"
            list="known-sectors-list"
            type="text"
            required
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            placeholder="Ex.: Beco da Esperança / Bloco B"
            className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
          />
          <datalist id="known-sectors-list">
            {knownSectors.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </div>

        <div className="grid grid-cols-5 gap-3">
          <div className="col-span-2">
            <label
              htmlFor="hh-number"
              className="block text-sm font-semibold text-slate-800"
            >
              Nº / Casa / Apto
            </label>
            <input
              id="hh-number"
              type="text"
              value={addressNumber}
              onChange={(e) => setAddressNumber(e.target.value)}
              placeholder="Casa 12"
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="col-span-3">
            <label
              htmlFor="hh-family"
              className="block text-sm font-semibold text-slate-800"
            >
              Família / Responsável *
            </label>
            <input
              id="hh-family"
              type="text"
              required
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              placeholder="Ex.: Família Dona Maria"
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="hh-ref"
            className="block text-sm font-semibold text-slate-800"
          >
            Ponto de referência
          </label>
          <input
            id="hh-ref"
            type="text"
            value={referencePoint}
            onChange={(e) => setReferencePoint(e.target.value)}
            placeholder="Ex.: Portão verde ao lado da escadaria"
            className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
          />
        </div>

        <div>
          <label
            htmlFor="hh-phone"
            className="block text-sm font-semibold text-slate-800"
          >
            Telefone / WhatsApp da casa
          </label>
          <input
            id="hh-phone"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="(21) 99999-9999"
            className="tabular-nums mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => setShowExtra((v) => !v)}
            className="flex min-h-[44px] w-full items-center justify-between px-3.5 py-2 text-left text-sm font-semibold text-slate-700"
          >
            <span>Prazo personalizado e observações (opcional)</span>
            {showExtra ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showExtra && (
            <div className="space-y-3 border-t border-slate-200 p-3.5">
              <div>
                <label
                  htmlFor="hh-interval"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Meta de visita em dias (em branco = automático: 15d prioridade / 30d rotina)
                </label>
                <input
                  id="hh-interval"
                  type="number"
                  min={1}
                  max={180}
                  value={customInterval}
                  onChange={(e) => setCustomInterval(e.target.value)}
                  placeholder="Automático por risco"
                  className="tabular-nums mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="hh-notes"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Observações do domicílio
                </label>
                <textarea
                  id="hh-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex.: Melhor horário pela manhã, cachorro no quintal..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm text-slate-900"
                />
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
              ? 'Salvar alterações'
              : 'Cadastrar domicílio'}
        </button>
      </form>
    </BottomSheet>
  );
}
