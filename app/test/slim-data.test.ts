import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  FREQUENCY_FIELDS,
  FREQUENCY_ROW_FIELDS,
  PLAYBOOK_DROPPED,
  slimmerFor,
  slimPlaybook,
  slimPlayFrequency,
} from '../../scripts/slim-data.ts';

// DECISIONS 2026-12-18 "Room in the Play route": the app build leaves out JSON fields the app never reads.
const ROOT = join(__dirname, '../..');
const read = (p: string) =>
  JSON.parse(readFileSync(join(ROOT, p), 'utf8')) as Record<string, unknown>;

describe('slimmed JSON in the app bundle', () => {
  it('keeps every field the AI reads from the play-frequency table, with the same values', () => {
    const full = read('cards/data/play-frequency.json');
    const slim = slimPlayFrequency(full);
    expect(Object.keys(slim).sort()).toEqual([...FREQUENCY_FIELDS].sort());
    expect(slim.asOf).toEqual(full.asOf);
    expect(slim.leaderColors).toEqual(full.leaderColors);
    const rows = full.cards as Record<string, unknown>[];
    const kept = slim.cards as Record<string, unknown>[];
    expect(kept).toHaveLength(rows.length);
    rows.forEach((r, i) => {
      for (const k of FREQUENCY_ROW_FIELDS) expect(kept[i]![k]).toEqual(r[k]);
      expect(
        Object.keys(kept[i]!).every((k) => (FREQUENCY_ROW_FIELDS as readonly string[]).includes(k)),
      ).toBe(true);
    });
  });

  it('keeps the fields FrequencyRow declares in ai/src/knowledge.ts (a new field must be kept too)', () => {
    const src = readFileSync(join(ROOT, 'ai/src/knowledge.ts'), 'utf8');
    const body = /interface FrequencyRow \{([^}]*)\}/.exec(src)?.[1] ?? '';
    const declared = [...body.matchAll(/^\s*(\w+)\??:/gm)].map((m) => m[1]);
    expect(declared.sort()).toEqual([...FREQUENCY_ROW_FIELDS].sort());
  });

  it('drops only the notes and assertions of each playbook', () => {
    const dir = 'ai/playbooks';
    const files = readdirSync(join(ROOT, dir)).filter((f) => f.endsWith('.json'));
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const full = read(`${dir}/${f}`);
      const slim = slimPlaybook(full);
      const { notes, assertions, ...rest } = full;
      expect(notes === undefined && assertions === undefined).toBe(false);
      expect(slim).toEqual(rest);
      expect(PLAYBOOK_DROPPED).toEqual(['notes', 'assertions']);
    }
  });

  it('slims only those files', () => {
    expect(slimmerFor('/x/optcg-sim/cards/data/play-frequency.json')).toBe(slimPlayFrequency);
    expect(slimmerFor('C:\\x\\cards\\data\\play-frequency.json?import')).toBe(slimPlayFrequency);
    expect(slimmerFor('/x/optcg-sim/ai/playbooks/OP17-039.json')).toBe(slimPlaybook);
    expect(slimmerFor('/x/optcg-sim/docs/research/meta-lists.json')).toBeNull();
    expect(slimmerFor('/x/optcg-sim/cards/data/sets/OP-01.json')).toBeNull();
    expect(slimmerFor('/x/optcg-sim/ai/src/playbook.ts')).toBeNull();
  });
});
