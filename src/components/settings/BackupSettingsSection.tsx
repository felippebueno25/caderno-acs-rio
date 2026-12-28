import { useState } from 'react';
import { Download, Upload } from 'lucide-react';
import {
  createEncryptedBackup,
  restoreEncryptedBackup,
  triggerBackupDownload,
} from '../../db/backupService';
import { formatShortDatePtBr } from '../../domain/visitSchedule';

interface BackupSettingsSectionProps {
  lastBackupAt?: string;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

export function BackupSettingsSection({
  lastBackupAt,
  onNotify,
}: BackupSettingsSectionProps) {
  const [exportPassword, setExportPassword] = useState('');
  const [exportPasswordConfirm, setExportPasswordConfirm] = useState('');
  const [exporting, setExporting] = useState(false);

  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restorePassword, setRestorePassword] = useState('');
  const [restoring, setRestoring] = useState(false);

  const handleExportBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (exportPassword.trim().length < 4) {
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
        `Backup criptografado gerado (${counts.households} domicílios, ${counts.residents} moradores).`,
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
        `Backup restaurado: ${counts.households} domicílios e ${counts.residents} moradores recuperados.`,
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

  return (
    <section className="space-y-4 py-5">
      <div>
        <h3 className="text-sm font-semibold text-[#0F172A]">
          Backup criptografado (LGPD)
        </h3>
        <p className="mt-1 text-xs text-[#475569]">
          Arquivo protegido com senha (AES-256) para guardar no Google Drive ou enviar para si mesma no WhatsApp.
        </p>
        <p className="mt-1 text-xs font-medium text-[#0F172A]">
          Último backup:{' '}
          {lastBackupAt ? formatShortDatePtBr(lastBackupAt) : 'ainda não realizado'}
        </p>
      </div>

      <form onSubmit={handleExportBackup} className="space-y-2.5">
        <p className="text-xs font-semibold text-[#475569]">Exportar backup</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <input
            type="password"
            value={exportPassword}
            onChange={(e) => setExportPassword(e.target.value)}
            placeholder="Criar senha (mín. 4 caracteres)"
            aria-label="Senha para criptografar o backup"
            className="h-11 rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#0F172A]"
          />
          <input
            type="password"
            value={exportPasswordConfirm}
            onChange={(e) => setExportPasswordConfirm(e.target.value)}
            placeholder="Repetir senha"
            aria-label="Confirmar senha do backup"
            className="h-11 rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#0F172A]"
          />
        </div>
        <button
          type="submit"
          disabled={exporting}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0B5C6B] px-4 text-sm font-semibold text-white hover:bg-[#084753] disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          <span>
            {exporting ? 'Criptografando...' : 'Baixar backup criptografado'}
          </span>
        </button>
      </form>

      <form onSubmit={handleRestoreBackup} className="space-y-2.5 pt-2">
        <p className="text-xs font-semibold text-[#475569]">
          Restaurar de arquivo
        </p>
        <input
          type="file"
          accept=".json,application/json"
          onChange={(e) => setRestoreFile(e.target.files?.[0] ?? null)}
          aria-label="Selecionar arquivo de backup"
          className="block w-full text-xs text-[#475569] file:mr-3 file:rounded-lg file:border file:border-[#DCE2E6] file:bg-[#F4F5F4] file:px-3 file:py-2 file:text-xs font-medium file:font-semibold file:text-[#0F172A]"
        />
        <input
          type="password"
          value={restorePassword}
          onChange={(e) => setRestorePassword(e.target.value)}
          placeholder="Senha do arquivo de backup"
          aria-label="Senha para descriptografar o backup"
          className="h-11 w-full rounded-lg border border-[#DCE2E6] bg-white px-3 text-sm text-[#0F172A]"
        />
        <button
          type="submit"
          disabled={restoring}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#DCE2E6] bg-white px-4 text-sm font-semibold text-[#0F172A] hover:bg-[#F4F5F4] disabled:opacity-50"
        >
          <Upload className="h-4 w-4" />
          <span>{restoring ? 'Restaurando...' : 'Restaurar dados'}</span>
        </button>
      </form>
    </section>
  );
}
