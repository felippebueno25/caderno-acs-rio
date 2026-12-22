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

    await clearDemoMicroarea(testDb);
    const remaining = await testDb.households.toArray();
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe(realHousehold.id);
  });

  it('exports and atomically restores an encrypted backup across databases', async () => {
    const sourceDb = createTestDb();
    await loadDemoMicroarea(sourceDb);

    const { envelope } = await createEncryptedBackup('rio2026', 5_000, sourceDb);
    const rawJson = JSON.stringify(envelope);

    const targetDb = createTestDb();
    const counts = await restoreEncryptedBackup(rawJson, 'rio2026', targetDb);

    expect(counts.households).toBe(6);
    expect(counts.residents).toBe(8);
    expect(await targetDb.households.count()).toBe(6);
    expect(await targetDb.residents.count()).toBe(8);
  });
});
