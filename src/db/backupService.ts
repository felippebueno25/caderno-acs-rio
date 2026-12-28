import {
  decryptBackup,
  encryptBackup,
  type EncryptedBackupEnvelope,
} from '../crypto/backupCrypto';
import { todayDateString } from '../domain/visitSchedule';
import type { BackupPayloadData, ProfileConfig } from '../types/models';
import { db, getOrCreateProfile, updateProfile, type AcsDatabase } from './database';

export async function createEncryptedBackup(
  password: string,
  iterations?: number,
  database: AcsDatabase = db,
): Promise<{ envelope: EncryptedBackupEnvelope; filename: string; counts: Record<string, number> }> {
  const [config, households, residents, visits, tasks] = await Promise.all([
    getOrCreateProfile(database),
    database.households.toArray(),
    database.residents.toArray(),
    database.visits.toArray(),
    database.tasks.toArray(),
  ]);

  // Strip device-specific PIN hash/salt from exported payload so restoring on another device never locks out
  const safeConfig: ProfileConfig = {
    ...config,
    pinEnabled: false,
    pinHash: undefined,
    pinSalt: undefined,
  };

  const payload: BackupPayloadData = {
    config: safeConfig,
    households,
    residents,
    visits,
    tasks,
  };

  const envelope = await encryptBackup(payload, password, iterations);
  const slug = (config.microarea || 'microarea')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const filename = `backup-acs-${slug || 'rio'}-${todayDateString()}.acsbak.json`;

  await updateProfile({ lastBackupAt: envelope.createdAt }, database);

  return {
    envelope,
    filename,
    counts: {
      households: households.length,
      residents: residents.length,
      visits: visits.length,
      tasks: tasks.length,
    },
  };
}

export function triggerBackupDownload(
  envelope: EncryptedBackupEnvelope,
  filename: string,
): void {
  const blob = new Blob([JSON.stringify(envelope, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function isValidBackupPayload(data: unknown): data is BackupPayloadData {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  return (
    Array.isArray(obj.households) &&
    Array.isArray(obj.residents) &&
    Array.isArray(obj.visits) &&
    Array.isArray(obj.tasks)
  );
}

export async function restoreEncryptedBackup(
  rawJsonText: string,
  password: string,
  database: AcsDatabase = db,
): Promise<{ households: number; residents: number; visits: number; tasks: number }> {
  let parsedEnvelope: unknown;
  try {
    parsedEnvelope = JSON.parse(rawJsonText);
  } catch {
    throw new Error('O arquivo selecionado não é um JSON válido.');
  }

  const payload = await decryptBackup<unknown>(parsedEnvelope, password);
  if (!isValidBackupPayload(payload)) {
    throw new Error('A estrutura interna do backup é inválida ou incompatível.');
  }

  const currentProfile = await getOrCreateProfile(database);
  const hasAnyDemo =
    payload.households.some((h) => h.isDemo) ||
    payload.residents.some((r) => r.isDemo) ||
    payload.visits.some((v) => v.isDemo) ||
    payload.tasks.some((t) => t.isDemo);

  await database.transaction(
    'rw',
    [
      database.config,
      database.households,
      database.residents,
      database.visits,
      database.tasks,
    ],
    async () => {
      await database.households.clear();
      await database.residents.clear();
      await database.visits.clear();
      await database.tasks.clear();

      if (payload.households.length > 0) {
        await database.households.bulkPut(payload.households);
      }
      if (payload.residents.length > 0) {
        await database.residents.bulkPut(payload.residents);
      }
      if (payload.visits.length > 0) {
        await database.visits.bulkPut(payload.visits);
      }
      if (payload.tasks.length > 0) {
        await database.tasks.bulkPut(payload.tasks);
      }

      const mergedProfile: ProfileConfig = {
        ...currentProfile,
        unitName: payload.config?.unitName || currentProfile.unitName,
        teamName: payload.config?.teamName || currentProfile.teamName,
        microarea: payload.config?.microarea || currentProfile.microarea,
        agentName: payload.config?.agentName || currentProfile.agentName,
        onboardingCompleted: true,
        isDemoLoaded: hasAnyDemo,
        updatedAt: new Date().toISOString(),
      };
      await database.config.put(mergedProfile);
    },
  );

  return {
    households: payload.households.length,
    residents: payload.residents.length,
    visits: payload.visits.length,
    tasks: payload.tasks.length,
  };
}
