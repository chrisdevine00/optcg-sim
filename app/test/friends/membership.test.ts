/** The group this device is in: what is kept of it, and where a group link goes. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  forgetGroup,
  groupNow,
  hasJoined,
  isKept,
  joinOffered,
  keepGroup,
  linkIn,
  offered,
  openLink,
  refuseOffered,
  resetGroupForTests,
  subscribeGroup,
  takeLink,
} from '../../src/friends/membership.ts';
import { exportEverything } from '../../src/store/data.ts';
import { MemoryStore } from '../../src/store/memory.ts';
import { fakeWindow, type FakeWindow } from './fake-window.ts';

const KEY = 'optcg.friends';
const SECRET = 'a-made-up/secret+1';
const LINK = `https://example.test/optcg-sim/friends#k=${encodeURIComponent(SECRET)}`;

let win: FakeWindow;
beforeEach(() => {
  win = fakeWindow();
  resetGroupForTests();
});
afterEach(() => vi.unstubAllGlobals());

describe('the link', () => {
  it('leaves the address bar, and its secret is kept', () => {
    win.goTo(`/optcg-sim/friends?a=1#k=${encodeURIComponent(SECRET)}`);
    takeLink();
    expect(win.url()).toBe('/optcg-sim/friends?a=1');
    expect(win.history.length).toBe(1);
    expect(groupNow()).toEqual({ secret: SECRET });
    expect(JSON.parse(win.store.get(KEY)!)).toEqual({ secret: SECRET });
    // Opening a link is not joining: a name comes first.
    expect(hasJoined()).toBe(false);
  });

  it('is only looked for on its own page, and only there is the address touched', () => {
    for (const at of ['/optcg-sim/rules#k=1', '/optcg-sim/friends#other', '/optcg-sim/friends']) {
      win.goTo(at);
      takeLink();
      expect(win.url()).toBe(at);
    }
    expect(win.store.size).toBe(0);
  });

  it('is removed when it cannot be read, and nothing breaks', () => {
    for (const bad of ['#k=', '#k=%', '#k=%20', `#k=${'x'.repeat(600)}`]) {
      win.goTo(`/optcg-sim/friends/${bad}`);
      takeLink();
      expect(win.url()).toBe('/optcg-sim/friends/');
      expect(groupNow()).toBeNull();
    }
  });

  it('can be pasted, with what people copy around it', () => {
    expect(linkIn(LINK)).toBe(SECRET);
    expect(linkIn(`Join us: ${LINK}\n`)).toBe(SECRET);
    expect(linkIn(`<${LINK}>`)).toBe(SECRET);
    for (const no of ['', 'hello', 'https://example.test/friends', '#k=', 'x#k=%E0%A4%A'])
      expect(linkIn(no)).toBeNull();
  });

  it('for the group this device is in changes nothing', () => {
    openLink(SECRET);
    keepGroup(SECRET, { token: 't', name: 'Ana' });
    openLink(SECRET);
    expect(groupNow()).toEqual({ secret: SECRET, token: 't', name: 'Ana' });
    expect(offered()).toBeNull();
  });

  it('for another group waits for a yes', () => {
    openLink(SECRET);
    keepGroup(SECRET, { token: 't', name: 'Ana', game: { id: 'g' } });
    win.goTo('/optcg-sim/friends#k=other');
    takeLink();
    expect(win.url()).toBe('/optcg-sim/friends');
    expect(groupNow()?.secret).toBe(SECRET);
    expect(offered()).toBe('other');
    refuseOffered();
    expect([offered(), groupNow()?.secret]).toEqual([null, SECRET]);
    openLink('other');
    joinOffered();
    expect(offered()).toBeNull();
    expect(groupNow()).toEqual({ secret: 'other' });
    expect(win.store.get(KEY)).not.toContain('"t"');
  });

  it('replaces a group whose link stopped working, and one that was never joined, unasked', () => {
    openLink(SECRET);
    openLink('second');
    expect(groupNow()).toEqual({ secret: 'second' });
    keepGroup('second', { token: 't', name: 'Ana' });
    keepGroup('second', { token: undefined });
    openLink('third');
    expect([groupNow(), offered()]).toEqual([{ secret: 'third' }, null]);
  });
});

describe('what is kept', () => {
  it('is only of the group there is now', () => {
    openLink(SECRET);
    keepGroup('of an older connection', { token: 'x', name: 'Eve' });
    expect(groupNow()).toEqual({ secret: SECRET });
    forgetGroup();
    keepGroup(SECRET, { token: 'x', name: 'Ana' });
    expect([groupNow(), win.store.size]).toEqual([null, 0]);
  });

  it('tells its readers, in this tab and from another', () => {
    const heard = vi.fn();
    const stop = subscribeGroup(heard);
    openLink(SECRET);
    expect(heard).toHaveBeenCalledTimes(1);
    win.store.set(KEY, JSON.stringify({ secret: SECRET, token: 't', name: 'Ana' }));
    win.dispatchEvent(new Event('storage'));
    expect(heard).toHaveBeenCalledTimes(2);
    expect(hasJoined()).toBe(true);
    // The same object until something changes: React asks for it often.
    expect(groupNow()).toBe(groupNow());
    stop();
    forgetGroup();
    expect(heard).toHaveBeenCalledTimes(2);
  });

  it('lasts for the page when storage is blocked or full, and says so', () => {
    win.block();
    openLink(SECRET);
    keepGroup(SECRET, { token: 't', name: 'Ana' });
    expect(groupNow()).toEqual({ secret: SECRET, token: 't', name: 'Ana' });
    expect(isKept()).toBe(false);
    forgetGroup();
    expect(groupNow()).toBeNull();
  });

  it('is nothing when it is not what was written', () => {
    for (const raw of ['{', 'null', '[]', '{"secret":1}', '{"token":"t","name":"Ana"}']) {
      win.store.set(KEY, raw);
      expect(groupNow(), raw).toBeNull();
    }
    win.store.set(
      KEY,
      '{"secret":"s","token":5,"name":{},"game":{"id":"g","format":"chess","deck":{"leader":"A","main":[1]}}}',
    );
    expect(groupNow()).toEqual({ secret: 's', game: { id: 'g' } });
    win.store.set(KEY, JSON.stringify({ secret: 's', game: { id: 'g', started: true } }));
    expect(groupNow()).toEqual({ secret: 's', game: { id: 'g', started: true } });
    win.store.set(KEY, JSON.stringify({ secret: 's', game: { id: 'g', deckName: 'Mine' } }));
    expect(groupNow()).toEqual({ secret: 's', game: { id: 'g', deckName: 'Mine' } });
    const seen = { id: 'g', seat: 'p2', turn: 5, seenEnd: true };
    win.store.set(KEY, JSON.stringify({ secret: 's', game: seen }));
    expect(groupNow()).toEqual({ secret: 's', game: seen });
    for (const odd of [
      { seat: 'p3', turn: 5 },
      { seat: 'p1' },
      { seat: 'p1', turn: 'x' },
      { seat: 'p1', turn: -1 },
    ]) {
      win.store.set(KEY, JSON.stringify({ secret: 's', game: { id: 'g', ...odd } }));
      expect(groupNow()).toEqual({ secret: 's', game: { id: 'g' } });
    }
    win.store.set(KEY, JSON.stringify({ secret: 's', game: { id: 'g', deckName: 7 } }));
    expect(groupNow()).toEqual({ secret: 's', game: { id: 'g' } });
    win.store.set(KEY, JSON.stringify({ secret: 's', game: { id: 'g', started: 1 } }));
    expect(groupNow()).toEqual({ secret: 's', game: { id: 'g' } });
  });

  it('is not in an exported file', async () => {
    openLink(SECRET);
    keepGroup(SECRET, { token: 'the-token', name: 'Ana' });
    const text = await exportEverything(new MemoryStore());
    expect(text).not.toContain(SECRET);
    expect(text).not.toContain('the-token');
    expect(text).not.toContain(KEY);
  });
});
