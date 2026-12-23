/** As much of a browser window as the friends pages' own modules touch: an address, a history, storage. */
import { vi } from 'vitest';

export class FakeWindow extends EventTarget {
  readonly store = new Map<string, string>();
  readonly history = {
    length: 1,
    state: null,
    replaceState: (_s: unknown, _t: string, to: string) => this.goTo(to),
    pushState: (_s: unknown, _t: string, to: string) => {
      this.history.length++;
      this.goTo(to);
    },
  };
  location = new URL('https://example.test/optcg-sim/');
  private blocked = false;

  readonly localStorage = {
    getItem: (key: string) => {
      if (this.blocked) throw new Error('blocked');
      return this.store.get(key) ?? null;
    },
    setItem: (key: string, value: string) => {
      if (this.blocked) throw new Error('blocked');
      this.store.set(key, value);
    },
    removeItem: (key: string) => {
      if (this.blocked) throw new Error('blocked');
      this.store.delete(key);
    },
  };

  goTo(to: string): void {
    this.location = new URL(to, this.location.origin);
  }
  /** The address without the origin. */
  url(): string {
    const { pathname, search, hash } = this.location;
    return pathname + search + hash;
  }
  block(): void {
    this.blocked = true;
  }
  scrollTo(): void {
    // Nothing to scroll.
  }
}

/** `window` is this until `vi.unstubAllGlobals()`. */
export function fakeWindow(): FakeWindow {
  const win = new FakeWindow();
  vi.stubGlobal('window', win);
  return win;
}
