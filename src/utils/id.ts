import * as Crypto from 'expo-crypto';

export function uuid(): string {
  return Crypto.randomUUID();
}

export function shortId(prefix: string, length = 8): string {
  const bytes = new Uint8Array(length);
  Crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i]!.toString(16).padStart(2, '0');
  }
  return `${prefix}-${out}`;
}

export async function mockHash(input: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, input).then((hash) =>
    hash.slice(0, 24),
  );
}