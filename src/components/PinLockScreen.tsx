import { useState } from 'react';
import { Delete, LockKeyhole } from 'lucide-react';
import { verifyPin } from '../crypto/pinCrypto';
import type { ProfileConfig } from '../types/models';

interface PinLockScreenProps {
  profile: ProfileConfig;
  onUnlocked: () => void;
}

export function PinLockScreen({ profile, onUnlocked }: PinLockScreenProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const handleDigit = (digit: string) => {
    if (pin.length >= 6 || checking) return;
    setError('');
    setPin((prev) => prev + digit);
  };

  const handleBackspace = () => {
    if (checking) return;
    setError('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handleUnlock = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (pin.length < 4 || checking) return;
    try {
      setChecking(true);
      const ok = await verifyPin(pin, profile.pinHash, profile.pinSalt);
      if (ok) {
        setPin('');
        onUnlocked();
      } else {
        setError('PIN incorreto. Confira os números e tente novamente.');
        setPin('');
      }
    } catch {
      setError('Erro ao verificar PIN neste navegador.');
      setPin('');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-white px-6 py-10 text-[#0F172A]">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F5F4] text-[#0F172A]">
          <LockKeyhole className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold">Caderno ACS bloqueado</h1>
        <p className="mt-1 text-sm text-[#475569]">
          {profile.unitName || 'Digite seu PIN para acessar a microárea'}
        </p>
      </div>

      <form onSubmit={handleUnlock} className="my-6">
        <div className="flex justify-center gap-3" aria-live="polite">
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`h-3.5 w-3.5 rounded-full border-2 transition-all ${
                  filled
                    ? 'border-[#0F172A] bg-[#0F172A]'
                    : 'border-[#CBD5E1] bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-center text-sm font-medium text-[#B91C1C]"
          >
            {error}
          </p>
        )}

        <div className="mt-7 grid grid-cols-3 gap-2.5">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="tabular-nums flex h-14 items-center justify-center rounded-lg border border-[#DCE2E6] bg-white text-xl font-semibold text-[#0F172A] hover:bg-[#F4F5F4] active:bg-[#E2E8F0]"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Apagar último número"
            className="flex h-14 items-center justify-center rounded-lg border border-[#DCE2E6] bg-[#F4F5F4] text-[#475569] hover:bg-[#E2E8F0]"
          >
            <Delete className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="tabular-nums flex h-14 items-center justify-center rounded-lg border border-[#DCE2E6] bg-white text-xl font-semibold text-[#0F172A] hover:bg-[#F4F5F4] active:bg-[#E2E8F0]"
          >
            0
          </button>
          <button
            type="submit"
            disabled={pin.length < 4 || checking}
            className="flex h-14 items-center justify-center rounded-lg bg-[#0B5C6B] text-sm font-semibold text-white hover:bg-[#084753] disabled:opacity-40"
          >
            {checking ? '...' : 'Entrar'}
          </button>
        </div>
      </form>

      <p className="text-center text-xs text-[#475569]">
        Dados salvos apenas neste aparelho.
      </p>
    </div>
  );
}
