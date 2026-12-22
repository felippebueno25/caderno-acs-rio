export interface EncryptedBackupEnvelope {
  app: 'caderno-acs-rio';
  version: 1;
  createdAt: string;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  cipher: 'AES-GCM-256';
  salt: string;
  iv: string;
  ciphertext: string;
}

const DEFAULT_BACKUP_ITERATIONS = 210_000;
const PIN_PBKDF2_ITERATIONS = 100_000;

function getSubtleCrypto(): SubtleCrypto {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Criptografia Web Crypto indisponível neste navegador.');
  }
  return globalThis.crypto.subtle;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
}

async function deriveAesKey(
  password: string,
  salt: Uint8Array,
  iterations: number,
  usages: KeyUsage[],
): Promise<CryptoKey> {
  const subtle = getSubtleCrypto();
  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    toArrayBuffer(encoder.encode(password)),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    usages,
  );
}

export async function encryptBackup<T>(
  payload: T,
  password: string,
  iterations: number = DEFAULT_BACKUP_ITERATIONS,
): Promise<EncryptedBackupEnvelope> {
  if (!password || password.trim().length < 4) {
    throw new Error('Defina uma senha com pelo menos 4 caracteres para proteger o backup.');
  }

  const subtle = getSubtleCrypto();
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(password, salt, iterations, ['encrypt']);

  const plaintext = new TextEncoder().encode(JSON.stringify(payload));
  const encryptedBuffer = await subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    key,
    toArrayBuffer(plaintext),
  );

  return {
    app: 'caderno-acs-rio',
    version: 1,
    createdAt: new Date().toISOString(),
    kdf: 'PBKDF2-SHA256',
    iterations,
    cipher: 'AES-GCM-256',
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
  };
}

function isValidEnvelope(value: unknown): value is EncryptedBackupEnvelope {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.app === 'caderno-acs-rio' &&
    candidate.version === 1 &&
    candidate.kdf === 'PBKDF2-SHA256' &&
    candidate.cipher === 'AES-GCM-256' &&
    typeof candidate.iterations === 'number' &&
    candidate.iterations >= 1_000 &&
    typeof candidate.salt === 'string' &&
    typeof candidate.iv === 'string' &&
    typeof candidate.ciphertext === 'string'
  );
}

export async function decryptBackup<T>(
  envelopeInput: unknown,
  password: string,
): Promise<T> {
  if (!isValidEnvelope(envelopeInput)) {
    throw new Error('Este arquivo não é um backup válido do Caderno ACS Rio.');
  }
  if (!password) {
    throw new Error('Informe a senha do backup para restaurar.');
  }

  const subtle = getSubtleCrypto();
  let salt: Uint8Array;
  let iv: Uint8Array;
  let ciphertext: Uint8Array;

  try {
    salt = base64ToBytes(envelopeInput.salt);
    iv = base64ToBytes(envelopeInput.iv);
    ciphertext = base64ToBytes(envelopeInput.ciphertext);
  } catch {
    throw new Error('Arquivo de backup corrompido (codificação inválida).');
  }

  const key = await deriveAesKey(password, salt, envelopeInput.iterations, ['decrypt']);

  try {
    const decryptedBuffer = await subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv) },
      key,
      toArrayBuffer(ciphertext),
    );
    const json = new TextDecoder().decode(decryptedBuffer);
    return JSON.parse(json) as T;
  } catch {
    throw new Error('Senha incorreta ou arquivo de backup adulterado.');
  }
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
