import { exports } from 'cloudflare:workers';
import { SCRIPTED_IDS, scriptReady } from '@optcg/cards';
import { ENGINE_VERSION } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import { ready } from '../src/cards.ts';

describe('the server starts', () => {
  it('answers its versions', async () => {
    const res = await exports.default.fetch('https://friends.test/');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { engine: string; data: string };
    expect(body.engine).toBe(ENGINE_VERSION);
    expect(typeof body.data).toBe('string');
  });

  it('loads every card and script', async () => {
    const lookup = await ready;
    expect(lookup('OP01-001')).toBeDefined();
    expect(SCRIPTED_IDS.size).toBeGreaterThan(0);
    for (const id of SCRIPTED_IDS) expect(scriptReady(id), id).toBe(true);
  });
});
