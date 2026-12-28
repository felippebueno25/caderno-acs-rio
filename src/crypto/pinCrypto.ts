import {
  base64ToBytes,
  bytesToBase64,
  getSubtleCrypto,
  toArrayBuffer,
} from './encoding';

const PIN_PBKDF2_ITERATIONS = 100_000;

async function derivePinHash(pin: string, salt: Uint8Array): Promise<string> {
  const subtle = getSubtleCrypto();
  const keyMaterial = await subtle.importKey(
    'raw',
    toArrayBuffer(new TextEncoder().encode(pin)),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: PIN_PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  return bytesToBase64(new Uint8Array(bits));
}

export async function createPinCredentials(
  pin: string,
): Promise<{ pinHash: string; pinSalt: string }> {
  if (!/^\d{4,6}$/.test(pin)) {
    throw new Error('O PIN deve conter de 4 a 6 números.');
  }
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const pinHash = await derivePinHash(pin, salt);
  return {
    pinHash,
    pinSalt: bytesToBase64(salt),
  };
}

export async function verifyPin(
  pin: string,
  expectedHash?: string,
  saltBase64?: string,
): Promise<boolean> {
  if (!expectedHash || !saltBase64 || !/^\d{4,6}$/.test(pin)) {
    return false;
  }
  try {
    const salt = base64ToBytes(saltBase64);
    const actualHash = await derivePinHash(pin, salt);
    if (actualHash.length !== expectedHash.length) return false;
    let diff = 0;
    for (let i = 0; i < actualHash.length; i++) {
      diff |= actualHash.charCodeAt(i) ^ expectedHash.charCodeAt(i);
    }
    return diff === 0;
  } catch {
    return false;
  }
}
