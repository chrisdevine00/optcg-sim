/** Playmat mode's preference (spec 2026-12-22): the device decides until the player does. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

type StorageHandler = (e: { key: string | null; newValue: string | null }) => void;

const store = new Map<string, string>();
let onStorage: StorageHandler[] = [];
let blocked = false;

/** A fresh module, as on a page load, on a device with this screen. */
async function load(device = { touchPoints: 5, screenW: 820, screenH: 1180 }) {
  vi.resetModules();
  onStorage = [];
  vi.stubGlobal('navigator', { maxTouchPoints: device.touchPoints });
  vi.stubGlobal('window', {
    screen: { width: device.screenW, height: device.screenH },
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
  it('the device default is a touch screen at least 700 px on its short side', async () => {
    const { defaultPlaymatMode: d } = await load();
    expect(d({ touchPoints: 5, screenW: 820, screenH: 1180 })).toBe(true);
    expect(d({ touchPoints: 0, screenW: 820, screenH: 1180 })).toBe(false);
    expect(d({ touchPoints: 5, screenW: 390, screenH: 844 })).toBe(false);
    expect(d({ touchPoints: 5, screenW: 700, screenH: 1000 })).toBe(true);
    expect(d({ touchPoints: 5, screenW: 699, screenH: 1000 })).toBe(false);
    expect(d({ touchPoints: 5, screenW: 1000, screenH: 699 })).toBe(false);
  });

  it('follows the default until the player sets it, and the choice is stored', async () => {
    const m = await load();
    const device = { touchPoints: 5, screenW: 820, screenH: 1180 };
    expect(m.getPlaymatMode()).toBe(m.DEVICE_DEFAULT_ON && m.defaultPlaymatMode(device));
    expect(m.playmatIsSet()).toBe(false);
    m.setPlaymatMode(true);
    expect(m.getPlaymatMode()).toBe(true);
    expect(store.get('optcg.playmat.v1')).toBe('on');
    m.setPlaymatMode(false);
    expect(m.getPlaymatMode()).toBe(false);
    expect(store.get('optcg.playmat.v1')).toBe('off');
    expect(m.playmatIsSet()).toBe(true);
  });

  it('a stored choice wins on the next page load, on any device', async () => {
    store.set('optcg.playmat.v1', 'on');
    const desktop = await load({ touchPoints: 0, screenW: 1920, screenH: 1080 });
    expect(desktop.getPlaymatMode()).toBe(true);
    expect(desktop.playmatIsSet()).toBe(true);
    store.set('optcg.playmat.v1', 'off');
    expect((await load()).getPlaymatMode()).toBe(false);
  });

  it('subscribers hear a change made here and one made in another tab', async () => {
    const m = await load();
    const seen: boolean[] = [];
    const stop = m.subscribePlaymatMode(() => seen.push(m.getPlaymatMode()));
    m.setPlaymatMode(true);
    onStorage.forEach((f) => f({ key: 'optcg.playmat.v1', newValue: 'off' }));
    onStorage.forEach((f) => f({ key: 'something.else', newValue: 'on' }));
    expect(seen).toEqual([true, false]);
    expect(m.playmatIsSet()).toBe(true);
    // Cleared in the other tab: back to the device's default.
    onStorage.forEach((f) => f({ key: 'optcg.playmat.v1', newValue: null }));
    expect(m.playmatIsSet()).toBe(false);
    stop();
    m.setPlaymatMode(true);
    expect(seen).toHaveLength(3);
  });

  it('with storage blocked the choice lasts for the page', async () => {
    blocked = true;
    const m = await load();
    expect(m.playmatIsSet()).toBe(false);
    m.setPlaymatMode(true);
    expect(m.getPlaymatMode()).toBe(true);
    expect(m.playmatIsSet()).toBe(true);
  });
});
