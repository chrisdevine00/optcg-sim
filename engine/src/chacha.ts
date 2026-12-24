/**
 * The ChaCha20 block function (D. J. Bernstein; 20 rounds), in plain synchronous TypeScript, for
 * server games' randomness (`GameSetup.entropy`, rng.ts). Used only as a keyed generator: block `n`
 * under a key and nonce is 64 bytes that cannot be told from random without the key, so outputs
 * reveal neither the key nor each other. Checked against published vectors in test/chacha.test.ts.
 */

/** The ChaCha quarter round on four words of `x` (RFC 8439 §2.1). */
function quarter(x: Uint32Array, a: number, b: number, c: number, d: number): void {
  let [wa, wb, wc, wd] = [x[a]! | 0, x[b]! | 0, x[c]! | 0, x[d]! | 0];
  wa = (wa + wb) | 0;
  wd ^= wa;
  wd = (wd << 16) | (wd >>> 16);
  wc = (wc + wd) | 0;
  wb ^= wc;
  wb = (wb << 12) | (wb >>> 20);
  wa = (wa + wb) | 0;
  wd ^= wa;
  wd = (wd << 8) | (wd >>> 24);
  wc = (wc + wd) | 0;
  wb ^= wc;
  wb = (wb << 7) | (wb >>> 25);
  x[a] = wa;
  x[b] = wb;
  x[c] = wc;
  x[d] = wd;
}

/** 20 rounds over a 16-word input block, plus the feed-forward (RFC 8439 §2.3). */
export function chachaPermute(init: Uint32Array): Uint32Array {
  const x = init.slice();
  for (let i = 0; i < 10; i++) {
    quarter(x, 0, 4, 8, 12);
    quarter(x, 1, 5, 9, 13);
    quarter(x, 2, 6, 10, 14);
    quarter(x, 3, 7, 11, 15);
    quarter(x, 0, 5, 10, 15);
    quarter(x, 1, 6, 11, 12);
    quarter(x, 2, 7, 8, 13);
    quarter(x, 3, 4, 9, 14);
  }
  for (let i = 0; i < 16; i++) x[i] = x[i]! + init[i]!;
  return x;
}

/**
 * Block `block` of the keystream for a 128-bit key (32 hex digits) and a 64-bit nonce (two
 * little-endian words), in ChaCha's standard 128-bit-key layout: "expand 16-byte k", the key twice,
 * a 64-bit block counter, the nonce.
 */
export function chacha20Block(
  key: string,
  nonce0: number,
  nonce1: number,
  block: number,
): Uint32Array {
  const k = [0, 8, 16, 24].map((at) => {
    const w = parseInt(key.slice(at, at + 8), 16);
    // The hex is bytes in order; ChaCha reads them as little-endian words.
    return (w >>> 24) | ((w >>> 8) & 0xff00) | ((w & 0xff00) << 8) | (w << 24);
  });
  return chachaPermute(
    Uint32Array.of(
      ...[0x61707865, 0x3120646e, 0x79622d36, 0x6b206574],
      ...k,
      ...k,
      ...[block, Math.floor(block / 4294967296), nonce0, nonce1],
    ),
  );
}
