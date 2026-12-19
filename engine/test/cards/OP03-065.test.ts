/** OP03-065 Chimney & Gonbe: a [Blocker]-only card (no script; the verified override carries the keyword). */
import { describe, expect, it } from 'vitest';
import { mk } from './helpers-op03g3.ts';

const ID = 'OP03-065';

describe('OP03-065 Chimney & Gonbe', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });
});
