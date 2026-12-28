import { describe, expect, it } from 'vitest';
import { createPinCredentials, verifyPin } from '../pinCrypto';

describe('pinCrypto (PBKDF2 PIN authentication)', () => {
  it('hashes and verifies 4-6 digit PINs securely', async () => {
    await expect(createPinCredentials('12a4')).rejects.toThrow();
    await expect(createPinCredentials('123')).rejects.toThrow();

    const { pinHash, pinSalt } = await createPinCredentials('2580');
    expect(await verifyPin('2580', pinHash, pinSalt)).toBe(true);
    expect(await verifyPin('2581', pinHash, pinSalt)).toBe(false);
    expect(await verifyPin('2580', undefined, pinSalt)).toBe(false);
  });
});
