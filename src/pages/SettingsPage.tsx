import { useEffect, useState } from 'react';
import {
  Download,
  Lock,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { createPinCredentials, verifyPin } from '../crypto/backupCrypto';
import {
  createEncryptedBackup,
  restoreEncryptedBackup,
  triggerBackupDownload,
} from '../db/backupService';
import { updateProfile } from '../db/database';
import { clearDemoMicroarea, loadDemoMicroarea } from '../db/seedDemo';
import { formatShortDatePtBr } from '../domain/visitSchedule';
import type { ProfileConfig } from '../types/models';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface SettingsPageProps {
  profile?: ProfileConfig;
  installPrompt: BeforeInstallPromptEvent | null;
  onTriggerInstall: () => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export function SettingsPage({
  profile,
  installPrompt,
  onTriggerInstall,
  onNotify,
}: SettingsPageProps) {
  const [unitName, setUnitName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [microarea, setMicroarea] = useState('');
  const [agentName, setAgentName] = useState('');

  // Backup state
  const [exportPassword, setExportPassword] = useState('');
  const [exportPasswordConfirm, setExportPasswordConfirm] = useState('');
  const [exporting, setExporting] = useState(false);

  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restorePassword, setRestorePassword] = useState('');
  const [restoring, setRestoring] = useState(false);

  // PIN state
  const [newPin, setNewPin] = useState('');
  const [currentPinToDisable, setCurrentPinToDisable] = useState('');

  useEffect(() => {
    if (!profile) return;
    setUnitName(profile.unitName);
    setTeamName(profile.teamName);
    setMicroarea(profile.microarea);
    setAgentName(profile.agentName);
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      unitName: unitName.trim(),
      teamName: teamName.trim(),
      microarea: microarea.trim(),
      agentName: agentName.trim(),
      onboardingCompleted: true,
    });
    onNotify('Dados da equipe salvos.');
  };

  const handleExportBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (exportPassword.length < 4) {
      onNotify('Escolha uma senha com pelo menos 4 caracteres.', 'error');
      return;
    }
    if (exportPassword !== exportPasswordConfirm) {
      onNotify('As duas senhas do backup não conferem.', 'error');
      return;
    }
    try {
      setExporting(true);
      const { envelope, filename, counts } =
        await createEncryptedBackup(exportPassword);
      triggerBackupDownload(envelope, filename);
      setExportPassword('');
      setExportPasswordConfirm('');
      onNotify(
        `Backup criptografado gerado (${counts.households} casas, ${counts.residents} moradores).`,
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Erro ao gerar backup.',
        'error',
      );
    } finally {
      setExporting(false);
    }
  };

  const handleRestoreBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreFile) {
      onNotify('Selecione o arquivo .acsbak.json primeiro.', 'error');
      return;
    }
    if (!restorePassword) {
      onNotify('Digite a senha usada na criação do backup.', 'error');
      return;
    }
    if (
      !window.confirm(
        'Restaurar este backup substituirá os dados atuais deste aparelho. Deseja continuar?',
      )
    ) {
      return;
    }
    try {
      setRestoring(true);
      const text = await restoreFile.text();
      const counts = await restoreEncryptedBackup(text, restorePassword);
      setRestoreFile(null);
      setRestorePassword('');
      onNotify(
        `Backup restaurado: ${counts.households} casas e ${counts.residents} moradores recuperados.`,
      );
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Falha ao restaurar backup.',
        'error',
      );
    } finally {
      setRestoring(false);
    }
  };

  const handleEnablePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4,6}$/.test(newPin)) {
      onNotify('O PIN deve conter de 4 a 6 números.', 'error');
      return;
    }
    const creds = await createPinCredentials(newPin);
    await updateProfile({
      pinEnabled: true,
      pinHash: creds.pinHash,
      pinSalt: creds.pinSalt,
    });
    setNewPin('');
    onNotify('Bloqueio por PIN ativado.');
  };

  const handleDisablePin = async (e: React.FormEvent) => {
    e.preventDefault();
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
  };

  return (
    <div className="space-y-5">
      {/* Instalação PWA */}
      <section className="rounded-xl border border-slate-300 bg-white p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F3F5] text-[#0B5C6B]">
            <Smartphone className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900">
              Usar como aplicativo offline no celular
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              <strong>No Android (Chrome):</strong> toque no menu ⋮ e escolha{' '}
              <em>Instalar aplicativo</em>.<br />
              <strong>No iPhone (Safari):</strong> toque em <em>Compartilhar</em>{' '}
              e depois em <em>Adicionar à Tela de Início</em>.
            </p>
            {installPrompt && (
              <button
                type="button"
                onClick={onTriggerInstall}
                className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#0B5C6B] px-4 text-sm font-bold text-white hover:bg-[#084753]"
              >
                Instalar aplicativo agora
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Backup Criptografado LGPD */}
      <section className="space-y-4 rounded-xl border border-slate-300 bg-white p-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Backup criptografado (LGPD)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            Gere um arquivo protegido com senha (AES-256) para guardar no seu Google Drive ou enviar para si mesma no WhatsApp.
          </p>
          <p className="mt-1.5 text-xs font-semibold text-slate-700">
            Último backup:{' '}
            {profile?.lastBackupAt
              ? formatShortDatePtBr(profile.lastBackupAt)
              : 'Ainda não realizado'}
          </p>
        </div>

        <form
          onSubmit={handleExportBackup}
          className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
        >
          <h3 className="text-sm font-bold text-slate-900">
            Exportar backup agora
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="password"
              value={exportPassword}
              onChange={(e) => setExportPassword(e.target.value)}
              placeholder="Criar senha (mín. 4 dígitos)"
              aria-label="Senha para criptografar o backup"
              className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            />
            <input
              type="password"
              value={exportPasswordConfirm}
              onChange={(e) => setExportPasswordConfirm(e.target.value)}
              placeholder="Repetir senha"
              aria-label="Confirmar senha do backup"
              className="h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
            />
          </div>
          <button
            type="submit"
            disabled={exporting}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0B5C6B] px-4 text-sm font-bold text-white hover:bg-[#084753] disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>
              {exporting ? 'Criptografando...' : 'Baixar backup criptografado'}
            </span>
          </button>
        </form>

        <form
          onSubmit={handleRestoreBackup}
          className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
        >
          <h3 className="text-sm font-bold text-slate-900">
            Restaurar backup de um arquivo
          </h3>
          <input
            type="file"
            accept=".json,application/json"
            onChange={(e) => setRestoreFile(e.target.files?.[0] ?? null)}
            aria-label="Selecionar arquivo de backup"
            className="block w-full text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-200 file:px-3 file:py-2 file:text-xs file:font-bold file:text-slate-800"
          />
          <input
            type="password"
            value={restorePassword}
            onChange={(e) => setRestorePassword(e.target.value)}
            placeholder="Senha do arquivo de backup"
            aria-label="Senha para descriptografar o backup"
            className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          />
          <button
            type="submit"
            disabled={restoring}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
          >
            <Upload className="h-4 w-4" />
            <span>{restoring ? 'Restaurando...' : 'Restaurar dados'}</span>
          </button>
        </form>
      </section>

      {/* Bloqueio por PIN */}
      <section className="space-y-3 rounded-xl border border-slate-300 bg-white p-4">
        <div className="flex items-start gap-2.5">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5C6B]" />
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Bloqueio por PIN no aplicativo
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Opcional: pede um código numérico de 4 a 6 dígitos ao abrir o app.
            </p>
          </div>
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
              className="tabular-nums h-11 flex-1 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#0B5C6B] px-4 text-sm font-bold text-white hover:bg-[#084753]"
            >
              Ativar PIN
            </button>
          </form>
        ) : (
          <form onSubmit={handleDisablePin} className="space-y-2">
            <p className="text-xs font-semibold text-emerald-800">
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
                className="tabular-nums h-11 flex-1 rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
              />
              <button
                type="submit"
                className="min-h-[44px] rounded-xl border border-red-300 bg-red-50 px-4 text-sm font-bold text-red-800 hover:bg-red-100"
              >
                Desativar
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Identificação da Unidade / Microárea */}
      <section className="rounded-xl border border-slate-300 bg-white p-4">
        <h2 className="text-base font-bold text-slate-900">
          Identificação da Unidade e Microárea
        </h2>
        <form onSubmit={handleSaveProfile} className="mt-3 space-y-3">
          <div>
            <label
              htmlFor="set-unit"
              className="block text-xs font-semibold text-slate-700"
            >
              Clínica da Família / CMS
            </label>
            <input
              id="set-unit"
              type="text"
              value={unitName}
              onChange={(e) => setUnitName(e.target.value)}
              placeholder="Ex.: CF Zilda Arns"
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="set-team"
                className="block text-xs font-semibold text-slate-700"
              >
                Equipe eSF
              </label>
              <input
                id="set-team"
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Equipe Sol"
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="set-ma"
                className="block text-xs font-semibold text-slate-700"
              >
                Microárea
              </label>
              <input
                id="set-ma"
                type="text"
                value={microarea}
                onChange={(e) => setMicroarea(e.target.value)}
                placeholder="MA 04"
                className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="set-agent"
              className="block text-xs font-semibold text-slate-700"
            >
              Nome da Agente
            </label>
            <input
              id="set-agent"
              type="text"
              value={agentName}
              onChange={(e) => setAgentName(e.target.value)}
              placeholder="Seu nome"
              className="mt-1 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900"
            />
          </div>

          <button
            type="submit"
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-slate-50 px-4 text-sm font-bold text-slate-900 hover:bg-slate-100"
          >
            Salvar identificação
          </button>
        </form>
      </section>

      {/* Dados de exemplo */}
      <section className="rounded-xl border border-slate-300 bg-white p-4">
        <h2 className="text-base font-bold text-slate-900">
          Microárea de demonstração
        </h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Carregue ou limpe as famílias fictícias sem afetar seus cadastros reais.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {!profile?.isDemoLoaded ? (
            <button
              type="button"
              onClick={async () => {
                await loadDemoMicroarea();
                onNotify('Microárea de exemplo carregada.');
              }}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              <Sparkles className="h-4 w-4 text-amber-600" />
              <span>Carregar dados de exemplo</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={async () => {
                await clearDemoMicroarea();
                onNotify('Dados de exemplo removidos.');
              }}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-amber-400 bg-amber-50 px-4 text-sm font-bold text-amber-950 hover:bg-amber-100"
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
