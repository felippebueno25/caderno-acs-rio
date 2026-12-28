import {
  base64ToBytes,
  bytesToBase64,
  getSubtleCrypto,
  toArrayBuffer,
} from './encoding';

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
