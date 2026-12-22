/**
 * Owner's type rulings (2026-12-21), made as overrides: OP06-034 Hyouzou is {Merfolk} by the
 * official erratum (OP-06.26), and P-038 Trafalgar Law's English print has both {Heart Pirates} and
 * {Dressrosa} (P.43). Each override pins the value whatever the upstream source says.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Card } from '../src/schema.ts';
import { applyOverride, type Override } from '../scripts/overrides.ts';

const SOURCE = 'official errata page / English print, as reported by the owner (2026-12-21)';
const override = (id: string) =>
  JSON.parse(readFileSync(new URL(`../overrides/${id}.json`, import.meta.url), 'utf8')) as Override;
const card = (id: string, types: string[]) =>
  ({
    id,
    types,
    effectText: '',
    triggerText: null,
    textFixes: [],
    verifiedBy: [],
  }) as unknown as Card;

describe("owner's type rulings (2026-12-21)", () => {
  it('OP06-034 Hyouzou: {Fish-Man} upstream becomes {Merfolk}', () => {
    const o = override('OP06-034');
    expect(o.fields?.types?.source).toBe(SOURCE);
    const c = card('OP06-034', ['Fish-Man']);
    expect(applyOverride(c, o).warnings).toEqual([]);
    expect(c.types).toEqual(['Merfolk']);
  });

  it('P-038 Trafalgar Law: {Heart Pirates} and {Dressrosa}, kept if upstream drops {Dressrosa}', () => {
    const o = override('P-038');
    expect(o.fields?.types?.source).toBe(SOURCE);
    const c = card('P-038', ['Heart Pirates', 'Dressrosa']);
    expect(applyOverride(c, o).warnings).toEqual([]);
    expect(c.types).toEqual(['Heart Pirates', 'Dressrosa']);
    const d = card('P-038', ['Heart Pirates']);
    expect(applyOverride(d, o).warnings).toHaveLength(1); // upstream changed: re-verify
    expect(d.types).toEqual(['Heart Pirates', 'Dressrosa']);
  });
});
