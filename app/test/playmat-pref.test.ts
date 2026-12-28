/** Playmat mode's preference (spec 2026-12-22): on until the player turns it off. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

type StorageHandler = (e: { key: string | null; newValue: string | null }) => void;

const store = new Map<string, string>();
let onStorage: StorageHandler[] = [];
let blocked = false;

/** A fresh module, as on a page load. */
async function load() {
  vi.resetModules();
  onStorage = [];
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => {
        if (blocked) throw new Error('blocked');
        return store.get(k) ?? null;
      },
      setItem: (k: string, v: string) => {
        if (blocked) throw new Error('blocked');
        store.set(k, v);
      },
    },
    addEventListener: (type: string, fn: StorageHandler) => {
      if (type === 'storage') onStorage.push(fn);
    },
  });
  return import('../src/art/playmatMode.ts');
}

beforeEach(() => {
  store.clear();
  blocked = false;
});

describe('the playmat mode preference', () => {
  it('is on for a player who never touched the switch, and nothing is stored', async () => {
    expect((await load()).getPlaymatMode()).toBe(true);
    // A default is not a choice.
    expect(store.size).toBe(0);
  });

  it('follows the default until the player sets it, and the choice is stored', async () => {
    const m = await load();
    expect(m.getPlaymatMode()).toBe(true);
    m.setPlaymatMode(true);
    expect(m.getPlaymatMode()).toBe(true);
    expect(store.get('optcg.playmat.v1')).toBe('on');
    m.setPlaymatMode(false);
    expect(m.getPlaymatMode()).toBe(false);
    expect(store.get('optcg.playmat.v1')).toBe('off');
  });

  it('a stored choice wins on the next page load', async () => {
    store.set('optcg.playmat.v1', 'off');
    expect((await load()).getPlaymatMode()).toBe(false);
    store.set('optcg.playmat.v1', 'on');
    expect((await load()).getPlaymatMode()).toBe(true);
  });

  it('subscribers hear a change made here and one made in another tab', async () => {
    const m = await load();
    const seen: boolean[] = [];
    const stop = m.subscribePlaymatMode(() => seen.push(m.getPlaymatMode()));
    m.setPlaymatMode(true);
    onStorage.forEach((f) => f({ key: 'optcg.playmat.v1', newValue: 'off' }));
    onStorage.forEach((f) => f({ key: 'something.else', newValue: 'on' }));
    expect(seen).toEqual([true, false]);
    // Cleared in the other tab: back to the default.
    onStorage.forEach((f) => f({ key: 'optcg.playmat.v1', newValue: null }));
    expect(m.getPlaymatMode()).toBe(true);
    stop();
    m.setPlaymatMode(true);
    expect(seen).toHaveLength(3);
  });

  it('with storage blocked the choice lasts for the page', async () => {
    blocked = true;
    const m = await load();
    m.setPlaymatMode(true);
    expect(m.getPlaymatMode()).toBe(true);
  });
});
