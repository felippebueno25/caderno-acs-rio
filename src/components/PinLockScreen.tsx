import { useState } from 'react';
import { Delete, LockKeyhole } from 'lucide-react';
import { verifyPin } from '../crypto/backupCrypto';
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
    setChecking(true);
    const ok = await verifyPin(pin, profile.pinHash, profile.pinSalt);
    setChecking(false);
    if (ok) {
      setPin('');
      onUnlocked();
    } else {
      setError('PIN incorreto. Confira os números e tente novamente.');
      setPin('');
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-[#0B5C6B] px-6 py-10 text-white">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
          <LockKeyhole className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-bold">Caderno ACS bloqueado</h1>
        <p className="mt-1 text-sm text-[#D5EEF2]">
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
                className={`h-4 w-4 rounded-full border-2 transition-all ${
                  filled
                    ? 'scale-110 border-white bg-white'
                    : 'border-white/40 bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-red-900/70 px-3 py-2 text-center text-sm font-medium text-red-100"
          >
            {error}
          </p>
        )}

        <div className="mt-7 grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="tabular-nums flex h-14 items-center justify-center rounded-xl bg-white/12 text-xl font-bold hover:bg-white/20 active:bg-white/30"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Apagar último número"
            className="flex h-14 items-center justify-center rounded-xl bg-white/10 text-sm font-semibold hover:bg-white/20 active:bg-white/30"
          >
            <Delete className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="tabular-nums flex h-14 items-center justify-center rounded-xl bg-white/12 text-xl font-bold hover:bg-white/20 active:bg-white/30"
          >
            0
          </button>
          <button
            type="submit"
            disabled={pin.length < 4 || checking}
            className="flex h-14 items-center justify-center rounded-xl bg-white text-sm font-bold text-[#0B5C6B] disabled:opacity-40"
          >
            {checking ? '...' : 'Entrar'}
          </button>
        </div>
      </form>

      <p className="text-center text-xs text-[#D5EEF2]">
        Seus dados permanecem salvos localmente neste aparelho.
      </p>
    </div>
  );
}
