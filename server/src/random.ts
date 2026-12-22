/** 128 bits nobody can guess, as 32 lowercase hex digits (what `GameSetup.entropy` wants). */
export const randomHex = (): string => toHex(crypto.getRandomValues(new Uint8Array(16)));

export const toHex = (bytes: Uint8Array): string =>
  [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
