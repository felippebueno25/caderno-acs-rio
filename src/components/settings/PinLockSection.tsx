import { useState } from 'react';
import { createPinCredentials, verifyPin } from '../../crypto/pinCrypto';
import { updateProfile } from '../../db/database';
import type { ProfileConfig } from '../../types/models';

interface PinLockSectionProps {
  profile?: ProfileConfig;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export function PinLockSection({ profile, onNotify }: PinLockSectionProps) {
  const [newPin, setNewPin] = useState('');
  const [currentPinToDisable, setCurrentPinToDisable] = useState('');
  const [saving, setSaving] = useState(false);

  const handleEnablePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4,6}$/.test(newPin)) {
      onNotify('O PIN deve conter de 4 a 6 números.', 'error');
      return;
    }
    try {
      setSaving(true);
      const creds = await createPinCredentials(newPin);
      await updateProfile({
        pinEnabled: true,
        pinHash: creds.pinHash,
        pinSalt: creds.pinSalt,
      });
      setNewPin('');
      onNotify('Bloqueio por PIN ativado.');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Erro ao ativar PIN.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDisablePin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const ok = await verifyPin(
        currentPinToDisable,
        profile?.pinHash,
        profile?.pinSalt,
      );
      if (!ok) {
        onNotify('PIN atual incorreto.', 'error');
        return;
      }
      await updateProfile({
        pinEnabled: false,
        pinHash: undefined,
        pinSalt: undefined,
      });
      setCurrentPinToDisable('');
      onNotify('Bloqueio por PIN desativado.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-3 py-5">
      <div>
        <h3 className="text-sm font-semibold text-[#0F172A]">
          Bloqueio por PIN
        </h3>
        <p className="mt-0.5 text-xs text-[#475569]">
          Pede um código de 4 a 6 números ao abrir o aplicativo.
        </p>
      </div>

      {!profile?.pinEnabled ? (
        <form onSubmit={handleEnablePin} className="flex gap-2">
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
            placeholder="Novo PIN (4 a 6 números)"
            aria-label="Definir novo PIN"
            className="tabular-nums h-11 flex-1 rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A]"
          />
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] rounded-lg bg-[#0B5C6B] px-4 text-sm font-semibold text-white hover:bg-[#084753] disabled:opacity-50"
          >
            Ativar PIN
          </button>
        </form>
      ) : (
        <form onSubmit={handleDisablePin} className="space-y-2">
          <p className="text-xs font-medium text-[#15803D]">
            PIN ativo neste aparelho.
          </p>
          <div className="flex gap-2">
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={currentPinToDisable}
              onChange={(e) =>
                setCurrentPinToDisable(e.target.value.replace(/\D/g, ''))
              }
              placeholder="Digite o PIN atual"
              aria-label="PIN atual para desativar"
              className="tabular-nums h-11 flex-1 rounded-lg border border-[#DCE2E6] px-3 text-sm text-[#0F172A]"
            />
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-lg border border-[#FECACA] bg-white px-4 text-sm font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-50"
            >
              Desativar
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
