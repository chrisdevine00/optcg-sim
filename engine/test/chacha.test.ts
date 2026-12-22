/**
 * The keyed generator behind `GameSetup.entropy` (engine/src/chacha.ts), against published vectors:
 * RFC 8439 §2.3.2 for the ChaCha20 block, and draft-strombergson-chacha-test-vectors-01 (TC1 and
 * TC8, 20 rounds) for the 128-bit key layout the engine uses.
 */
import { describe, expect, it } from 'vitest';
import { chacha20Block, chachaPermute } from '../src/chacha.ts';

/** Words as the little-endian bytes the documents print. */
const hex = (words: Uint32Array): string =>
  [...words]
    .flatMap((w) => [w & 255, (w >>> 8) & 255, (w >>> 16) & 255, w >>> 24])
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
/** Four bytes of hex as one little-endian word. */
const word = (h: string): number => Buffer.from(h, 'hex').readUInt32LE(0);

describe('ChaCha20', () => {
  it('RFC 8439 §2.3.2: the block function', () => {
    const key = Buffer.from(Array.from({ length: 32 }, (_, i) => i));
    const init = new Uint32Array([
      0x61707865,
      0x3320646e,
      0x79622d32,
      0x6b206574,
      ...Array.from({ length: 8 }, (_, i) => key.readUInt32LE(i * 4)),
      1,
      word('00000009'),
      word('0000004a'),
      word('00000000'),
    ]);
    expect(hex(chachaPermute(init))).toBe(
      '10f1e7e4d13b5915500fdd1fa32071c4c7d1f4c733c068030422aa9ac3d46c4e' +
        'd2826446079faa0914c2d705d98b02a2b5129cd1de164eb9cbd083e8a2503c4e',
    );
  });

  it('TC1, 128-bit key: the zero key and IV, blocks 0 and 1', () => {
    const key = '0'.repeat(32);
    expect(hex(chacha20Block(key, 0, 0, 0))).toBe(
      '89670952608364fd00b2f90936f031c8e756e15dba04b8493d00429259b20f46' +
        'cc04f111246b6c2ce066be3bfb32d9aa0fddfbc12123d4b9e44f34dca05a103f',
    );
    expect(hex(chacha20Block(key, 0, 0, 1))).toBe(
      '6cd135c2878c832b5896b134f6142a9d4d8d0d8f1026d20a0a81512cbce6e975' +
        '8a7143d021978022a384141a80cea3062f41f67a752e66ad3411984c787e30ad',
    );
  });

  it('TC8, 128-bit key: a random key and IV, blocks 0 and 1', () => {
    const key = 'c46ec1b18ce8a878725a37e780dfb735';
    const iv = [word('1ada31d5'), word('cf688221')] as const;
    expect(hex(chacha20Block(key, ...iv, 0))).toBe(
      '826abdd84460e2e9349f0ef4af5b179b426e4b2d109a9c5bb44000ae51bea90a' +
        '496beeef62a76850ff3f0402c4ddc99f6db07f151c1c0dfac2e56565d6289625',
    );
    expect(hex(chacha20Block(key, ...iv, 1))).toBe(
      '5b23132e7b469c7bfb88fa95d44ca5ae3e45e848a4108e98bad7a9eb15512784' +
        'a6a9e6e591dce674120acaf9040ff50ff3ac30ccfb5e14204f5e4268b90a8804',
    );
  });

  // Expected bytes from a separate implementation (Python, checked against TC1), since the published
  // vectors stop at small counters.
  it('the block counter carries past 32 bits: blocks 2^32 - 1 and 2^32', () => {
    const key = '0'.repeat(32);
    expect(hex(chacha20Block(key, 0, 0, 2 ** 32 - 1))).toBe(
      '38773e29d34dcde961172017bb452db2f2d52daf325dd115b598d02418429d89' +
        'd1c3d453bf5bb544dfd31ce15206df328b554c3ccaaadfc2d89dcf0f474d6f3d',
    );
    expect(hex(chacha20Block(key, 0, 0, 2 ** 32))).toBe(
      '02578457bb1fe5d5973121661dd2ff4cca9b06e2f24ec409904ea18b9a7adadf' +
        '7615efa4711ed67593cdaebe1519151766975c5d82db8ff33d2cca13636d810c',
    );
  });
});
