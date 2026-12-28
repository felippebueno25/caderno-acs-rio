import { describe, expect, it } from 'vitest';
import { decryptBackup, encryptBackup } from '../backupCrypto';

describe('backupCrypto (AES-GCM-256 + PBKDF2)', () => {
  it('encrypts and decrypts UTF-8 Portuguese data faithfully', async () => {
    const sample = {
      unidade: 'Clínica da Família Zilda Arns — Alemão',
      familias: ['Conceição', 'João & Ágatha'],
      total: 2,
    };

    const envelope = await encryptBackup(sample, 'senhaForte2026', 5_000);
    expect(envelope.app).toBe('caderno-acs-rio');
    expect(envelope.cipher).toBe('AES-GCM-256');
    expect(envelope.ciphertext).not.toContain('Zilda Arns');

    const restored = await decryptBackup<typeof sample>(envelope, 'senhaForte2026');
    expect(restored).toEqual(sample);
  });

  it('rejects decryption with wrong password', async () => {
    const envelope = await encryptBackup({ ok: true }, 'minhaSenha', 5_000);
    await expect(decryptBackup(envelope, 'senhaErrada')).rejects.toThrow(
      /Senha incorreta/i,
    );
  });

  it('rejects tampered ciphertext via AES-GCM auth tag', async () => {
    const envelope = await encryptBackup({ secret: '123' }, 'minhaSenha', 5_000);
    const flippedFirstChar = envelope.ciphertext.startsWith('A') ? 'B' : 'A';
    const tampered = {
      ...envelope,
      ciphertext: flippedFirstChar + envelope.ciphertext.slice(1),
    };

    await expect(decryptBackup(tampered, 'minhaSenha')).rejects.toThrow(
      /Senha incorreta ou arquivo de backup adulterado/i,
    );
  });
});
