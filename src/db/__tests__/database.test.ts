import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import {
  createEncryptedBackup,
  restoreEncryptedBackup,
} from '../backupService';
import {
  AcsDatabase,
  deleteHouseholdCascade,
  recordVisit,
  saveHousehold,
  saveResident,
  saveTask,
  toggleTaskStatus,
  updateProfile,
} from '../database';
import { clearDemoMicroarea, loadDemoMicroarea } from '../seedDemo';

function createTestDb(): AcsDatabase {
  return new AcsDatabase(`TestAcsDb-${globalThis.crypto.randomUUID()}`);
}

describe('AcsDatabase, Demo Seed & Encrypted Backup Restore', () => {
  it('performs full CRUD and cascade deletion cleanly', async () => {
    const testDb = createTestDb();

    const hh = await saveHousehold(
      {
        sector: 'Rua das Palmeiras',
        addressNumber: '45',
        familyName: 'Família Oliveira',
      },
      undefined,
      testDb,
    );

    const res = await saveResident(
      {
        householdId: hh.id,
        name: 'Lucia Oliveira',
        careLines: ['hipertensao'],
        vitacareId: 'CF-9912',
      },
      undefined,
      testDb,
    );

    await recordVisit(
      {
        householdId: hh.id,
        date: '2026-12-22',
        status: 'realizada',
        reason: 'rotina',
      },
      testDb,
    );

    const task = await saveTask(
      {
        householdId: hh.id,
        residentId: res.id,
        category: 'avisar_sisreg',
        title: 'Avisar consulta oftalmologia',
        priority: 'alta',
      },
      undefined,
      testDb,
    );

    const toggled = await toggleTaskStatus(task.id, testDb);
    expect(toggled?.status).toBe('concluida');
    expect(toggled?.completedAt).toBeTruthy();

    await deleteHouseholdCascade(hh.id, testDb);
    expect(await testDb.households.count()).toBe(0);
    expect(await testDb.residents.count()).toBe(0);
    expect(await testDb.visits.count()).toBe(0);
    expect(await testDb.tasks.count()).toBe(0);
  });

  it('clears demo records without touching real user households', async () => {
    const testDb = createTestDb();
    await loadDemoMicroarea(testDb);
    expect(await testDb.households.count()).toBe(6);

    const realHousehold = await saveHousehold(
      {
        sector: 'Travessa São José',
        addressNumber: '10',
        familyName: 'Família Real da ACS',
      },
      undefined,
      testDb,
    );
    expect(await testDb.households.count()).toBe(7);

    await recordVisit(
      {
        householdId: 'demo-hh-1',
        date: '2026-12-22',
        status: 'realizada',
        reason: 'prioridade',
      },
      testDb,
    );

    await clearDemoMicroarea(testDb);
    const remaining = await testDb.households.toArray();
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe(realHousehold.id);
    expect(await testDb.visits.count()).toBe(0);
  });

  it('maintains referential integrity across demo tasks and residents', async () => {
    const testDb = createTestDb();
    await loadDemoMicroarea(testDb);

    const residents = await testDb.residents.toArray();
    const residentById = new Map(residents.map((r) => [r.id, r]));
    const tasks = await testDb.tasks.toArray();

    for (const task of tasks) {
      if (task.residentId) {
        const linkedResident = residentById.get(task.residentId);
        expect(linkedResident).toBeDefined();
        expect(linkedResident?.householdId).toBe(task.householdId);
      }
    }
  });

  it('exports and atomically restores an encrypted backup across databases without leaking PIN credentials', async () => {
    const sourceDb = createTestDb();
    await loadDemoMicroarea(sourceDb);
    await updateProfile(
      {
        pinEnabled: true,
        pinHash: 'secret-hash',
        pinSalt: 'secret-salt',
      },
      sourceDb,
    );

    const { envelope } = await createEncryptedBackup('rio2026', 5_000, sourceDb);
    const rawJson = JSON.stringify(envelope);

    const targetDb = createTestDb();
    const counts = await restoreEncryptedBackup(rawJson, 'rio2026', targetDb);
    const restoredProfile = await targetDb.config.get('profile');

    expect(counts.households).toBe(6);
    expect(counts.residents).toBe(8);
    expect(await targetDb.households.count()).toBe(6);
    expect(await targetDb.residents.count()).toBe(8);
    expect(restoredProfile?.pinEnabled).toBe(false);
    expect(restoredProfile?.pinHash).toBeUndefined();
    expect(restoredProfile?.isDemoLoaded).toBe(true);
  });
});
