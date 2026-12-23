/** Playmat mode's preference (spec 2026-12-22): the device decides until the player does. */
import { beforeEach, describe, expect, it, vi } from 'vitest';

type StorageHandler = (e: { key: string | null; newValue: string | null }) => void;

const store = new Map<string, string>();
let onStorage: StorageHandler[] = [];
let blocked = false;

/** iPadOS Safari asks for desktop sites, so it says Mac; asked for the mobile site, it says iPad. */
const IPAD_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const IPAD_MOBILE_UA =
  'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const WINDOWS_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

/** `mouse`: the main pointer is a mouse or a trackpad (`(hover: hover) and (pointer: fine)`). */
const IPAD = { touchPoints: 5, screenW: 820, screenH: 1180, userAgent: IPAD_UA, mouse: false };

/** A fresh module, as on a page load, on this device. */
async function load(device = IPAD) {
  vi.resetModules();
  onStorage = [];
  vi.stubGlobal('navigator', {
    maxTouchPoints: device.touchPoints,
    userAgent: device.userAgent,
  });
  vi.stubGlobal('window', {
    screen: { width: device.screenW, height: device.screenH },
    matchMedia: (q: string) => ({
      matches: q === '(hover: hover) and (pointer: fine)' && device.mouse,
    }),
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
  // What a player gets who never touched the switch.
  it.each([
    ['iPad upright', IPAD, true],
    ['iPad sideways', { ...IPAD, screenW: 1180, screenH: 820 }, true],
    ['iPad with a trackpad', { ...IPAD, mouse: true }, true],
    ['iPad asked for the mobile site', { ...IPAD, userAgent: IPAD_MOBILE_UA, mouse: true }, true],
    ['iPad mini', { ...IPAD, screenW: 744, screenH: 1133 }, true],
    ['Android tablet', { ...IPAD, userAgent: ANDROID_UA, screenW: 800, screenH: 1280 }, true],
    ['phone', { ...IPAD, screenW: 390, screenH: 844 }, false],
    ['phone sideways', { ...IPAD, screenW: 844, screenH: 390 }, false],
    ['a short side of 700', { ...IPAD, screenW: 1000, screenH: 700 }, true],
    ['a short side of 699', { ...IPAD, screenW: 1000, screenH: 699 }, false],
    ['Mac', { ...IPAD, touchPoints: 0, screenW: 1512, screenH: 982, mouse: true }, false],
    [
      'Windows desktop',
      { touchPoints: 0, screenW: 1920, screenH: 1080, userAgent: WINDOWS_UA, mouse: true },
      false,
    ],
    [
      'Windows laptop with a touch screen',
      { touchPoints: 10, screenW: 1536, screenH: 864, userAgent: WINDOWS_UA, mouse: true },
      false,
    ],
    [
      'Windows tablet without its keyboard',
      { touchPoints: 10, screenW: 1368, screenH: 912, userAgent: WINDOWS_UA, mouse: false },
      true,
    ],
  ])('by default, on a touch tablet only: %s', async (_name, device, on) => {
    const m = await load(device);
    expect(m.getPlaymatMode()).toBe(on);
    // A default is not a choice: nothing is stored.
    expect(m.playmatIsSet()).toBe(false);
    expect(store.size).toBe(0);
  });

  it('follows the default until the player sets it, and the choice is stored', async () => {
    const m = await load();
    expect(m.getPlaymatMode()).toBe(true);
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
    const desktop = await load({
      touchPoints: 0,
      screenW: 1920,
      screenH: 1080,
      userAgent: WINDOWS_UA,
      mouse: true,
    });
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
    expect(m.getPlaymatMode()).toBe(true);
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
