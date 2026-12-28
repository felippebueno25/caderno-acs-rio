import { Trash2 } from 'lucide-react';
import { BackupSettingsSection } from '../components/settings/BackupSettingsSection';
import { PinLockSection } from '../components/settings/PinLockSection';
import { ProfileIdentitySection } from '../components/settings/ProfileIdentitySection';
import { clearDemoMicroarea, loadDemoMicroarea } from '../db/seedDemo';
import type { ProfileConfig } from '../types/models';

interface SettingsPageProps {
  profile?: ProfileConfig;
  canInstall: boolean;
  onTriggerInstall: () => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export function SettingsPage({
  profile,
  canInstall,
  onTriggerInstall,
  onNotify,
}: SettingsPageProps) {
  return (
    <div className="divide-y divide-[#DCE2E6]">
      <div className="pb-4">
        <h2 className="text-base font-semibold text-[#0F172A]">Ajustes</h2>
      </div>

      {/* Instalação PWA */}
      <section className="py-5">
        <h3 className="text-sm font-semibold text-[#0F172A]">
          Instalar no celular (offline)
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#475569]">
          Android (Chrome): menu ⋮ e <em>Instalar aplicativo</em>. iPhone (Safari):{' '}
          <em>Compartilhar</em> e <em>Adicionar à Tela de Início</em>.
        </p>
        {canInstall && (
          <button
            type="button"
            onClick={onTriggerInstall}
            className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0B5C6B] px-4 text-sm font-semibold text-white hover:bg-[#084753]"
          >
            Instalar aplicativo agora
          </button>
        )}
      </section>

      <BackupSettingsSection
        lastBackupAt={profile?.lastBackupAt}
        onNotify={onNotify}
      />

      <PinLockSection profile={profile} onNotify={onNotify} />

      <ProfileIdentitySection profile={profile} onNotify={onNotify} />

      {/* Dados de exemplo */}
      <section className="py-5">
        <h3 className="text-sm font-semibold text-[#0F172A]">
          Microárea de demonstração
        </h3>
        <p className="mt-0.5 text-xs text-[#475569]">
          Carregue ou remova domicílios fictícios sem afetar seus cadastros reais.
        </p>
        <div className="mt-3">
          {!profile?.isDemoLoaded ? (
            <button
              type="button"
              onClick={async () => {
                await loadDemoMicroarea();
                onNotify('Microárea de exemplo carregada.');
              }}
              className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#DCE2E6] bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-[#F4F5F4]"
            >
              Carregar dados de exemplo
            </button>
          ) : (
            <button
              type="button"
              onClick={async () => {
                await clearDemoMicroarea();
                onNotify('Dados de exemplo removidos.');
              }}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#DCE2E6] bg-[#F4F5F4] px-4 text-sm font-semibold text-[#0F172A] hover:bg-[#E2E8F0]"
            >
              <Trash2 className="h-4 w-4" />
              <span>Remover dados de exemplo</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
