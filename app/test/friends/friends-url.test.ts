/** Where the friends server is: checked by the build, and allowed by the policy from the same place. */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildCsp } from '../../../scripts/csp.ts';
import { checkFriendsUrl, friendsUrl } from '../../../scripts/friends-url.ts';

const connect = (csp: string) => csp.split('; ').find((d) => d.startsWith('connect-src'));

afterEach(() => vi.unstubAllEnvs());

describe('VITE_FRIENDS_URL', () => {
  it('may be missing: a build without a server is a good build', () => {
    for (const raw of [undefined, '', '  '])
      for (const production of [true, false]) expect(checkFriendsUrl(raw, production)).toBe('');
  });

  it('is an https origin, as an origin is written', () => {
    expect(checkFriendsUrl('https://friends.example.dev', true)).toBe(
      'https://friends.example.dev',
    );
    expect(checkFriendsUrl(' https://Friends.example.dev/ ', true)).toBe(
      'https://friends.example.dev',
    );
  });

  it.each([
    'friends.example.dev',
    'http://friends.example.dev',
    'wss://friends.example.dev',
    'https://friends.example.dev/group',
    'https://friends.example.dev/?k=1',
    'https://friends.example.dev/#k',
    'https://me:pw@friends.example.dev',
    'nonsense',
  ])('is nothing else: %s', (raw) => {
    for (const production of [true, false])
      expect(() => checkFriendsUrl(raw, production)).toThrow(
        /VITE_FRIENDS_URL must be .*https:\/\//,
      );
  });

  it('may be a server on this computer, but not in production', () => {
    expect(checkFriendsUrl('http://localhost:8787', false)).toBe('http://localhost:8787');
    expect(() => checkFriendsUrl('http://localhost:8787', true)).toThrow(/VITE_FRIENDS_URL/);
  });

  it('comes from the environment of the build', () => {
    vi.stubEnv('VITE_FRIENDS_URL', 'https://friends.example.dev/');
    expect(friendsUrl('production')).toBe('https://friends.example.dev');
    vi.stubEnv('VITE_FRIENDS_URL', 'friends');
    expect(() => friendsUrl('production')).toThrow(/VITE_FRIENDS_URL/);
  });

  it('stops the build when it is wrong, and says why', () => {
    const app = join(import.meta.dirname, '../..');
    const build = () =>
      execFileSync('npx', ['vite', 'build', '--outDir', '/dev/null/never'], {
        cwd: app,
        stdio: 'pipe',
        env: { ...process.env, VITE_FRIENDS_URL: 'http://friends.example.dev' },
      });
    expect(build).toThrow(/VITE_FRIENDS_URL must be/);
  }, 60_000);
});

describe('the policy', () => {
  it('stays as it is without a server', () => {
    expect(connect(buildCsp())).toBe("connect-src 'self'");
    expect(connect(buildCsp(undefined, ''))).toBe("connect-src 'self'");
  });
  it('lets the app reach the server, over https and its WebSocket, and nothing more', () => {
    const csp = buildCsp(undefined, 'https://friends.example.dev');
    expect(connect(csp)).toBe(
      "connect-src 'self' https://friends.example.dev wss://friends.example.dev",
    );
    expect(csp.replace(' https://friends.example.dev wss://friends.example.dev', '')).toBe(
      buildCsp(),
    );
    expect(connect(buildCsp(undefined, 'http://localhost:8787'))).toBe(
      "connect-src 'self' http://localhost:8787 ws://localhost:8787",
    );
  });
});
