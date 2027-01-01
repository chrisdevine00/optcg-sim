/** What the import window keeps of a deck when its text changes: a fix keeps the name, another deck does not. */
import { describe, expect, it } from 'vitest';
import { encodeDeckCode, MAX_PASTE } from '@optcg/cards/deckcode';
import { take } from '../src/decks/importing.ts';

const code = encodeDeckCode({
  leader: 'OP17-039',
  main: ['OP17-040', 'OP17-040', 'OP17-042', 'OP17-045'],
  name: 'Zoro rush',
  format: 'standard',
  art: {},
});
const first = take(code).draft;

describe('take', () => {
  it('a code becomes its list, with its name beside it', () => {
    expect(first).toMatchObject({ from: 'code', with: { name: 'Zoro rush' } });
    expect(first.text).toBe('1xOP17-039\n2xOP17-040\n1xOP17-042\n1xOP17-045');
  });
  it('a changed line keeps what came with the deck', () => {
    const r = take(first.text.replace('1xOP17-042', '3xOP17-042'), first);
    expect(r.draft.with?.name).toBe('Zoro rush');
    expect(r.fresh).toBe(false);
  });
  it('another list, a JSON deck or an empty box does not', () => {
    for (const t of ['1xOP01-001\n4xOP01-016\n4xOP01-025', '{"name":"B","main":[]}', '']) {
      const r = take(t, first);
      expect(r.draft, t).toEqual({ text: t });
      expect(r.fresh, t).toBe(true);
    }
  });
  it('text that is too long leaves everything as it was', () => {
    const r = take('x'.repeat(MAX_PASTE + 1), first);
    expect(r).toMatchObject({ draft: first, fresh: false, kept: true });
    expect(r.problem).toContain('too much');
  });
});
