/** Turning the iPad in the middle of a game (playmat-rotate.spec.ts). */
import { expect, type Page } from '@playwright/test';

export interface Size {
  width: number;
  height: number;
}
export const turned = ({ width, height }: Size): Size => ({ width: height, height: width });

/** The status bar and the home indicator of an iPad without a home button. */
export const INSETS = { top: 24, right: 0, bottom: 20, left: 0 };
export async function notched(page: Page) {
  const s = await page.context().newCDPSession(page);
  await s.send('Emulation.setSafeAreaInsetsOverride', { insets: INSETS });
}

/** What the player has done and is asked, and where they are: a turn changes none of it. */
export const state = (page: Page) =>
  page.evaluate(() => {
    const all = (sel: string, of: (e: HTMLElement) => string | null | undefined) =>
      [...document.querySelectorAll<HTMLElement>(sel)].map(of);
    const d = document.querySelector<HTMLElement>('#decision');
    const a = document.activeElement as HTMLElement | null;
    return {
      kind: d?.dataset.kind,
      mode: d?.dataset.mode,
      title: document.querySelector('#decision-title')?.textContent,
      place: ['floating', 'sheet'].filter((c) => d?.classList.contains(c)),
      foot: all('#decision .dec-foot button', (e) => e.textContent),
      selected: all('.bc.selected', (e) => e.dataset.handle),
      chosen: all('[aria-pressed="true"]', (e) => e.textContent),
      bar: all('.actionbar [role="menuitem"]', (e) => e.textContent),
      targets: all('[data-glyph="target"]', (e) => e.dataset.handle),
      dialogs: all('[role="dialog"], dialog[open], [role="menu"]', (e) =>
        e.getAttribute('aria-label'),
      ),
      text: all('textarea', (e) => (e as HTMLTextAreaElement).value),
      log: document.querySelectorAll('.log-ol li').length,
      // (The element itself, whatever the layout calls it.)
      focus: a && a !== document.body ? a.id || a.dataset.handle || a.outerHTML.slice(0, 80) : null,
    };
  });

/** Turns it, and waits until the mat is laid out for the new window and everything has settled. */
export async function turn(page: Page, to: Size) {
  await page.setViewportSize(to);
  await expect(page.locator('.board.mat')).toHaveClass(
    to.height > to.width ? /\bupright\b/ : /^(?!.*\bupright\b)/,
  );
  await expect
    .poll(() =>
      page.locator('.board').evaluate((b) => {
        const r = b.getBoundingClientRect();
        return [r.width - innerWidth, r.height - innerHeight].map(Math.round);
      }),
    )
    .toEqual([0, 0]);
  await page.waitForTimeout(800);
}

/**
 * What is wrong with the layout: a control or a panel that is cut off, or under the status bar or the
 * home indicator; a prompt over a face-up card on the board or over the plate.
 */
export const wrong = (page: Page) =>
  page.evaluate((safe) => {
    const out: string[] = [];
    const box = (e: Element) => e.getBoundingClientRect();
    const shown = (sel: string) =>
      [...document.querySelectorAll<HTMLElement>(sel)].filter(
        (e) => e.checkVisibility() && !e.closest('[inert]') && box(e).width > 1,
      );
    const name = (e: Element) => `${e.tagName} ${e.id} ${e.className}`;
    const { innerWidth: W, innerHeight: H } = window;
    for (const e of shown(
      '#decision.floating:not(.sheet), #decision.sheet button, .actionbar, .dock, .mat-drawer, .game-menu, .mat-btn, .mat-last-row, .mat-menu, .mat-notes, .popmenu, .spread .bc, .spread-foot, .bc-leader, .bc-characters',
    )) {
      const r = box(e);
      if (
        r.left < safe.left - 0.5 ||
        r.top < safe.top - 0.5 ||
        r.right > W - safe.right + 0.5 ||
        r.bottom > H - safe.bottom + 0.5
      )
        out.push(
          `outside: ${name(e)} ${[r.left, r.top, r.right, r.bottom].map(Math.round).join()} in ${W}x${H}`,
        );
    }
    if (document.documentElement.scrollWidth > W || document.documentElement.scrollHeight > H)
      out.push('the page scrolls');
    const hit = (a: DOMRect, b: DOMRect) =>
      a.x < b.right - 0.5 && b.x < a.right - 0.5 && a.y < b.bottom - 0.5 && b.y < a.bottom - 0.5;
    // What a prompt may be over, by name:
    // - the bottom sheet, your side of the board: it is where the cards to choose from are;
    // - a page under 1024 px wide, a card that cannot be tapped and is not in the battle. No iPad's page
    //   is: upright, one that narrow is laid out 1024 px wide.
    const cards = W < 1024 ? '.bc.legal, .bc.selected, .bc.battle' : '.bc';
    for (const p of shown('#decision.floating:not(.sheet)'))
      for (const c of shown(`.mat-btn, .mat-last-row, .mat-menu, .actionbar, .hand-veil, ${cards}`))
        if (!p.contains(c) && hit(box(p), box(c))) out.push(`the prompt is over ${name(c)}`);
    return out;
  }, INSETS);

export function listen(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}
