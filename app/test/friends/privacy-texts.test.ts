/**
 * What the app says about privacy, in a build with a friends server and in one without: each must be
 * true of its own build, also for people who never join. The times are the server's own
 * (server/src/timing.ts), so a change there fails here.
 */
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AboutView } from '../../src/about/AboutRoute.tsx';
import { FRIENDS_PRIVACY, PRIVACY, privacy } from '../../src/about/credits.ts';
import { DataSection } from '../../src/settings/DataSection.tsx';
import { offlineText } from '../../src/shell/OfflineLine.tsx';

// Loaded by Vitest, not imported: an import would put the server's Workers types into the app's typecheck.
const { CHECK_MS, KEPT_MS, REMATCH_HOLD_MS } = await vi.importActual<
  Record<'CHECK_MS' | 'KEPT_MS' | 'REMATCH_HOLD_MS', number>
>('../../../server/src/timing.ts');
const URL_ = 'https://friends.example.dev';
const DAY = 24 * 60 * 60 * 1000;
const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), 'utf8').replace(/\s+/g, ' ');
const words = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ');
const about = (friendsUrl?: string) =>
  words(
    renderToStaticMarkup(
      createElement(AboutView, { version: null, today: new Date('2026-12-23'), friendsUrl }),
    ),
  );
const data = (url?: string) =>
  words(
    renderToStaticMarkup(createElement(DataSection, { say: vi.fn(), onChanged: vi.fn(), url })),
  );

describe('a build without a friends server', () => {
  it('says that there is none, and no word of friends', () => {
    expect(privacy(false)).toBe(PRIVACY);
    for (const html of [about(), about(''), data(), data('')]) expect(html).not.toMatch(/friend/i);
    expect(about()).toContain('no server of ours');
    expect(data()).toContain('live in this browser only. Nothing is sent anywhere.');
    expect(offlineText(false)).toContain('Everything works;');
  });
});

describe('a build with one', () => {
  const page = about(URL_);
  it('does not say that there is no server, or that nothing is ever sent', () => {
    expect(page).not.toContain('no server of ours');
    expect(data(URL_)).not.toMatch(/browser only|Nothing is sent anywhere/);
    expect(offlineText(true)).not.toContain('Everything works');
    expect(offlineText(true)).toMatch(/friends/);
  });
  it('says that nothing is sent without joining, what is sent after, and where to', () => {
    for (const p of privacy(true)) expect(page).toContain(p);
    expect(page).toMatch(/Nothing is sent to it unless you join a friends group\./);
    for (const what of ['your name', 'your challenges', 'the deck', 'your moves', 'Cloudflare'])
      expect(FRIENDS_PRIVACY.join(' ')).toContain(what);
  });
  it('still says what the art hosts learn, and that there is no account', () => {
    for (const p of [
      'no account',
      'no analytics',
      'An image address names the card',
      'no referrer',
    ])
      expect(page).toContain(p);
  });
  it('gives the times the server keeps', () => {
    expect(KEPT_MS).toBe(7 * DAY);
    expect(CHECK_MS).toBe(7 * DAY);
    // "Soon after", though a rematch holds it a little.
    expect(REMATCH_HOLD_MS).toBeLessThanOrEqual(DAY / 24);
    expect(page).toContain('or else 7 days after it ended');
    expect(page).toContain('7 days after a player was last there');
    expect(page).toContain('within a week after that');
    expect(data(URL_)).toContain('for up to 7 days after it ends');
  });
  it('says that devices are told apart, and that whoever runs the server can read it', () => {
    expect(page).toContain('a random code for each device you join from');
    expect(page).toContain('Whoever runs the server can read what it keeps.');
  });
  it('says what deleting does not reach, and whose deck an export holds', () => {
    expect(page).toContain('That does not reach the friends server');
    expect(data(URL_)).toContain('your friend’s name and deck');
  });
});

describe('the texts that are the same in every build', () => {
  it('the README covers both, in the words of the About page', () => {
    const readme = read('../../../README.md');
    expect(readme).not.toContain('no server of ours, no analytics');
    expect(readme).toContain('VITE_FRIENDS_URL');
    expect(readme).toContain('Nothing is sent to it unless you join a friends group.');
    for (const p of FRIENDS_PRIVACY) expect(readme).toContain(p.replaceAll('’', "'"));
  });
  it('PRODUCT.md knows of the server', () => {
    expect(read('../../../PRODUCT.md')).not.toMatch(/No server/i);
  });
  it('index.html promises nothing about the app as a whole', () => {
    const html = read('../../index.html');
    expect(html).not.toContain('nothing leaves it');
    expect(html).toContain(
      '<noscript>OPTCG Sim needs JavaScript to run. Without it, nothing is sent anywhere.</noscript>',
    );
  });
});
