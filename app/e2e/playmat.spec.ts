/**
 * The playmat (design 2026-12-26): one bar between the two sides, everything else is cards. A turn by
 * dragging and one by tapping, being attacked, the trays, the menu and the log, on every screen it is
 * drawn for, and what a keyboard and a screen reader get.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { nextDecision } from './game-support.ts';
import { drag, mid, settledBox } from './support/drag.ts';
import { spotOn } from './support/finger.ts';
import { box, hit, inside, matGame, openMat, SCREENS } from './support/mat.ts';

const LATE = 'scenario=late&seed=7&speed=4';
const FILLER = 'OP01-010';
const many = (n: number) => Array.from({ length: n }, () => FILLER);
const json = (s: object) =>
  `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}&speed=4`;
const SIDE = { life: many(3), hand: [], deck: many(10), costArea: { active: 4, rested: 0 } };
/** Vanilla cards on both sides: nothing asks anything. */
const plain = (me: object = {}, them: object = {}, more: object = {}) =>
  json({
    ...{ mode: 'ai', seed: 3, turn: 5, activePlayer: 'p1', firstPlayer: 'p1' },
    p1: {
      leader: 'ST01-001',
      ...SIDE,
      hand: [FILLER, 'OP01-012'],
      characters: ['OP01-023'],
      ...me,
    },
    p2: { leader: 'ST04-001', ...SIDE, ...them },
    ...more,
  });
/** The opponent's turn, with 2 DON!! on their Leader: it attacks yours. */
const attacked = (me: object = {}) =>
  plain(
    { hand: [FILLER, 'OP01-012', 'ST01-014'], characters: ['OP09-072'], ...me },
    { leader: { card: 'ST04-001', don: 2 }, costArea: { active: 0, rested: 2 } },
    { turn: 4, activePlayer: 'p2' },
  );

const HAND = '.mc[data-zone="hand"]';
const MINE = '.mc[data-zone="my-chars"]';
const MY_LEADER = '.mc[data-zone="my-row"].bc-leader';
const THEIR_LEADER = '.mc[data-zone="opp-row"].bc-leader';
const decision = (page: Page) => page.locator('#decision');
/** A question's buttons take no tap in the first half second (a tap meant for what was there before). */
const settledButton = (page: Page, name: string) =>
  page.locator('.bar-btns button:not([data-waits])', { hasText: name });
const label = (page: Page) => page.locator('.bar-label');

/** The bar's sheet, once it has faded in or out, and whether the attack's line is under the bar. */
const sheet = async (page: Page) => {
  await page.waitForTimeout(400);
  return page.evaluate(() => {
    const z = (s: string) => Number(getComputedStyle(document.querySelector(s)!).zIndex);
    const line = document.querySelector('.attack-arrow') ? '.attack-arrow' : '.drag-aim';
    return {
      shown: getComputedStyle(document.querySelector('.bar-sheet')!, '::before').opacity,
      arrowUnder: z(line) < z('.mat-bar'),
    };
  });
};

test.describe.configure({ mode: 'parallel' });
test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

for (const [name, size] of SCREENS) {
  test.describe(name, () => {
    test('everything is on the screen, and nothing lies over something else', async ({ page }) => {
      await matGame(page, LATE, size);
      const window = { x: 0, y: 0, ...size };
      expect(await box(page.locator('.board'))).toEqual(window);
      const bar = await box(page.locator('.mat-bar'));
      expect(inside(bar, window)).toBe(true);
      const parts = ['.bar-turn', '.bar-btns', '.mat-menu', '.bar-say'];
      const boxes = await Promise.all(parts.map((s) => box(page.locator(s))));
      boxes.forEach((a, i) => {
        expect(inside(a, window), parts[i]).toBe(true);
        boxes.slice(i + 1).forEach((b, j) => {
          expect(hit(a, b), `${parts[i]} and ${parts[i + 1 + j]}`).toBe(false);
        });
      });
      for (const b of await page.locator('.bar-btns button, .mat-menu').all()) {
        const r = await box(b);
        // (44 px to a finger: a phone's buttons reach past what is drawn.)
        const grown = await b.evaluate((e) => {
          const top = parseFloat(getComputedStyle(e, '::after').top);
          return top < 0 ? -2 * top : 0;
        });
        expect(Math.round(r.height + grown)).toBeGreaterThanOrEqual(44);
        expect(Math.round(r.width)).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(size.width);
      await expect(label(page)).toHaveText('Your turn');
    });

    test('a card is dragged onto your side: the others make room and it lands there', async ({
      page,
    }) => {
      await matGame(page, plain(), size);
      const card = page.locator(`${HAND}[data-card="OP01-012"]`);
      const from = await settledBox(card);
      const area = await box(page.locator('.char-area.mine'));
      const other = await box(page.locator(MINE));
      const d = await drag(page, { x: from.x + from.width / 2, y: from.y + 20 });
      await d.to(mid(area));
      await expect(page.locator('.board')).toHaveAttribute('data-dragging', 'play');
      // The one that was there has moved over.
      await expect.poll(async () => (await box(page.locator(MINE))).x).toBeLessThan(other.x - 10);
      await d.up();
      await expect(page.locator(MINE)).toHaveCount(2);
      await expect(page.locator('.drag-ghosts > *')).toHaveCount(0);
      expect(inside(await settledBox(page.locator(`${MINE}[data-card="OP01-012"]`)), area)).toBe(
        true,
      );
    });

    test('an attack is pulled from a card, locks on a target, and is asked once', async ({
      page,
    }) => {
      await matGame(page, plain(), size);
      const from = mid(await box(page.locator(MY_LEADER)));
      const to = mid(await box(page.locator(THEIR_LEADER)));
      const d = await drag(page, from);
      await expect(page.locator('.drag-aim')).toHaveCount(1);
      expect(await sheet(page)).toEqual({ shown: '1', arrowUnder: true });
      await d.to(to);
      await expect(page.getByTestId('battle-number')).toHaveText('+0');
      await d.up();
      await expect(page.locator('#confirm-attack')).toBeVisible();
      await expect(page.locator('.attack-arrow')).toHaveCount(1);
      await page.locator('#confirm-attack').click();
      await expect(page.locator(MY_LEADER)).toHaveClass(/rested/);
      await expect.poll(() => nextDecision(page)).toBe('main');
      await expect(page.locator('.attack-arrow')).toHaveCount(0);
    });

    test('attacked: the number, one plan for Blocker and Counters, and its button', async ({
      page,
    }) => {
      await openMat(page, attacked(), size);
      expect(await nextDecision(page)).toBe('block');
      await expect(label(page)).toHaveText('Opp turn');
      const number = page.getByTestId('battle-number');
      await expect(number).toHaveText('−3000');
      await expect(page.locator('.attack-arrow')).toHaveCount(1);
      // The bar is a raised sheet over the arrow, which shows through it a little.
      expect(await sheet(page)).toEqual({ shown: '1', arrowUnder: true });
      const buttons = page.locator('.bar-btns button');
      await expect(buttons).toHaveText(['Take the hit']);
      // A Counter, twice over: added, and taken back.
      const counter = page.locator(`${HAND}[data-card="${FILLER}"]`).first();
      await counter.click();
      await expect(number).toHaveText('−2000');
      await expect(buttons).toHaveText(['Take the hit', 'Counter']);
      await counter.click();
      await expect(buttons).toHaveText(['Take the hit']);
      // The Blocker with it.
      await page.locator(`${MINE}[data-glyph="block"], ${MINE}.legal`).first().click();
      await expect(buttons).toHaveText(['Take the hit', 'Block']);
      await counter.click();
      await expect(buttons).toHaveText(['Take the hit', 'Block + Counter']);
      await settledButton(page, 'Block + Counter').click();
      await expect(page.locator(`${MINE}[data-card="OP09-072"]`)).toHaveCount(0);
    });
  });
}

test('the shortest phone window: an empty pile is no wider than its place', async ({ page }) => {
  const size = { width: 375, height: 553 };
  await matGame(page, plain(), size);
  const trash = page.locator('.z.trash');
  await expect(trash.locator('.slot.empty')).toHaveCount(2);
  for (const z of await trash.all()) {
    const place = await box(z);
    const drawn = await box(z.locator('.slot.empty'));
    expect(inside(drawn, place)).toBe(true);
    // (Sideways only: at this height the opponent's back row is partly above the window.)
    expect(drawn.x).toBeGreaterThanOrEqual(0);
    expect(drawn.x + drawn.width).toBeLessThanOrEqual(size.width);
  }
});

test('DON!! are pulled from their pile: the further left, the more', async ({ page }) => {
  await matGame(page, plain());
  const toks = page.locator('[data-zid="costArea"] .tok:not(.r)');
  await expect(toks).toHaveCount(4);
  const second = await settledBox(toks.nth(2));
  const leader = mid(await box(page.locator(MY_LEADER)));
  const d = await drag(page, { x: second.x + 3, y: second.y + 20 }, leader);
  await d.up();
  await expect(toks).toHaveCount(2);
  await expect(page.locator(`${MY_LEADER} .don-under`)).toHaveAttribute('data-n', '2');
  await expect(page.locator(`${MY_LEADER} .mc-pow`)).toHaveText('7000');
});

test('a drop on nothing springs back, and says nothing', async ({ page }) => {
  await matGame(page, plain());
  const from = await settledBox(page.locator(HAND).first());
  const d = await drag(page, { x: from.x + 30, y: from.y + 20 }, { x: 420, y: 60 });
  await d.up();
  await expect(page.locator('.drag-ghosts > *')).toHaveCount(0);
  await expect(page.locator('.drag-nope')).toHaveCount(0);
  await expect(page.locator(HAND)).toHaveCount(2);
  await expect(decision(page)).toHaveAttribute('data-kind', 'main');
});

test.describe('by finger, on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 393, height: 659 } });
  const phone = { width: 393, height: 659 };

  test('a card is played by a drag, another by taps', async ({ page }) => {
    await matGame(page, plain({ costArea: { active: 6, rested: 0 } }), phone);
    const area = mid(await box(page.locator('.char-area.mine')));
    const from = await settledBox(page.locator(HAND).first());
    const d = await drag(page, { x: from.x + 20, y: from.y + 20 }, area, { touch: true });
    await d.up();
    await expect(page.locator(MINE)).toHaveCount(2);
    await page.locator(HAND).first().tap();
    await page.locator('.bar-btns .bbtn.gold').tap();
    await expect(page.locator(MINE)).toHaveCount(3);
  });

  test('in a defense each Counter card in the hand says its number, as a tag on its top edge', async ({
    page,
  }) => {
    await openMat(page, attacked(), phone);
    await expect(decision(page)).toHaveAttribute('data-kind', 'block', { timeout: 15_000 });
    const tags = page.locator('.mc-counter');
    await expect(tags.first()).toBeVisible();
    for (const tag of await tags.all()) {
      const look = await tag.evaluate((el) => {
        const s = getComputedStyle(el);
        const card = el.closest('.mc')!.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        return { position: s.position, filled: s.backgroundColor, down: r.top - card.top };
      });
      expect(look.position).toBe('absolute');
      expect(look.filled).not.toBe('rgba(0, 0, 0, 0)');
      expect(look.down).toBeLessThan(16);
    }
  });

  test('a second finger calls the drag off', async ({ page }) => {
    await matGame(page, plain(), phone);
    const from = await settledBox(page.locator(HAND).first());
    const d = await drag(
      page,
      { x: from.x + 20, y: from.y + 20 },
      { x: 200, y: 380 },
      { touch: true },
    );
    await d.second({ x: 40, y: 200 });
    await d.up();
    await expect(page.locator('.drag-ghosts > *')).toHaveCount(0);
    await expect(page.locator(HAND)).toHaveCount(2);
  });

  test('a phone too small for the side panel has the mat, whatever the switch says', async ({
    page,
  }) => {
    await matGame(page, plain(), phone, { 'optcg.playmat.v1': 'off' });
    await page.setViewportSize({ width: 659, height: 330 });
    await expect(page.getByText('Turn your phone upright')).toBeVisible();
    await page.setViewportSize(phone);
    await expect(page.locator('.mat-bar').getByTestId('end-turn')).toBeVisible();
  });
});

test('a sixth Character: who leaves is chosen, or it is all taken back', async ({ page }) => {
  await matGame(page, plain({ characters: many(5) }));
  await page.locator(HAND).first().click();
  await page.locator('.bar-btns .bbtn.gold').click();
  const confirm = page.locator('.bar-btns .bbtn.gold');
  await expect(confirm).toHaveText(/^Trash and play/);
  await expect(confirm).toHaveAttribute('aria-disabled', 'true');
  // Taken back, the DON!! and the card are where they were.
  await settledButton(page, 'Cancel').click();
  // (Back at the question before it, with the card still selected.)
  await expect(page.locator('.bar-btns .bbtn.gold')).toHaveText('Play');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('end-turn')).toBeVisible();
  await expect(page.locator('[data-zid="costArea"] .tok:not(.r)')).toHaveCount(4);
  await expect(page.locator(HAND)).toHaveCount(2);
  await page.locator(HAND).first().click();
  await page.locator('.bar-btns .bbtn.gold').click();
  await page.locator(MINE).nth(1).click();
  await settledButton(page, 'Trash and play').click();
  await expect(page.locator(MINE)).toHaveCount(5);
  await expect(page.locator('[data-zid="costArea"] .tok:not(.r)')).not.toHaveCount(4);
});

test('a changed power reads as its card lies: level on a standing one, with the print on a rested one', async ({
  page,
}) => {
  // ST30-001: on the other player's turn its Luffys have 3000 more (the owner's report, 2026-12-31).
  const luffy = 'ST30-012';
  const two = (don: number) => [
    { card: luffy, rested: true, don },
    { card: luffy, don },
  ];
  await matGame(page, plain({ characters: two(1) }, { leader: 'ST30-001', characters: two(0) }));
  /** How far the number and its card are turned on the screen, clockwise. */
  const turned = (zone: string) =>
    page.locator(`.mc[data-zone="${zone}"]`).evaluateAll((all) =>
      all.map((mc) => {
        const of = (n: Element | null) => {
          let m = new DOMMatrix();
          for (; n; n = n.parentElement)
            m = new DOMMatrix(getComputedStyle(n).transform).multiply(m);
          return (Math.round((Math.atan2(m.b, m.a) * 180) / Math.PI) + 360) % 360;
        };
        const text = mc.querySelector('.mc-pow .mc-txt')!;
        return { says: text.textContent, number: of(text), card: of(mc.querySelector('.bc-face')) };
      }),
    );
  await expect
    .poll(() => turned('opp-chars'))
    .toEqual([
      { says: '9000', number: 270, card: 270 },
      { says: '9000', number: 0, card: 180 },
    ]);
  await expect
    .poll(() => turned('my-chars'))
    .toEqual([
      { says: '7000', number: 90, card: 90 },
      { says: '7000', number: 0, card: 0 },
    ]);
});

test('the hit that would lose the game is asked about, in red', async ({ page }) => {
  await openMat(page, attacked({ life: [] }));
  await nextDecision(page);
  // (Two quick taps are one answer: the red button takes the place of the first.)
  await settledButton(page, 'Take the hit').dblclick();
  await expect(page.locator('.bar-say')).toHaveText('You lose the game.');
  const buttons = page.locator('.bar-btns button');
  await expect(buttons).toHaveText(['Cancel', 'Take the hit']);
  await expect(buttons.last()).toHaveClass(/red/);
  await settledButton(page, 'Take the hit').click();
  await expect(label(page)).toHaveText('You lose');
  await expect(page.locator('.board')).toHaveAttribute('data-lost', 'me');
});

test('cards to put in order are laid out and numbered, from a hand too', async ({ page }) => {
  // OP05-054: draw 2, then 2 cards of the hand go to the bottom of the deck in any order.
  await matGame(page, plain({ hand: ['OP05-054', 'OP01-012', 'OP01-023', 'ST01-014'] }));
  await page.locator(`${HAND}[data-card="OP05-054"]`).click();
  await settledButton(page, 'Play').click();
  await nextDecision(page);
  // (Where the card itself shows: a hand's cards overlap.)
  for (const id of ['OP01-012', 'OP01-023']) {
    const at = await spotOn(page.locator(`${HAND}[data-card="${id}"]`).first());
    await page.mouse.click(at.x, at.y);
  }
  await settledButton(page, 'Choose 2').click();
  const tray = page.locator('.mat-tray .mc');
  await expect(tray).toHaveCount(2);
  await tray.nth(1).click();
  await tray.nth(0).click();
  await expect(tray.nth(1).locator('.mc-step')).toHaveText('1');
  await expect(tray.nth(0).locator('.mc-step')).toHaveText('2');
  await settledButton(page, 'Done').click();
  await expect(page.locator('.mat-tray')).toHaveCount(0);
  await expect(page.locator(HAND)).toHaveCount(3);
});

test('a trash is laid out over the opponent’s side, and Escape puts it away', async ({ page }) => {
  await matGame(page, plain({ trash: many(24) }));
  await page.locator('[data-zid="trash"]').click();
  const tray = page.locator('.mat-tray');
  await expect(tray).toBeVisible();
  await expect(page.locator('.bar-say')).toHaveText(/Your trash · 24 cards/);
  const bar = await box(page.locator('.mat-bar'));
  const back = await box(page.locator('.tray-back'));
  expect(back.y + back.height).toBeLessThanOrEqual(bar.y + 4);
  await page.keyboard.press('Escape');
  await expect(tray).toHaveCount(0);
});

test('the last move opens the log, the dots the menu, and both stay on the screen', async ({
  page,
}) => {
  for (const [, size] of SCREENS) {
    await matGame(page, LATE, size);
    const window = { x: 0, y: 0, ...size };
    const dots = page.getByRole('button', { name: 'Game menu' });
    await dots.click();
    const menu = page.locator('.game-menu');
    await expect(menu).toBeVisible();
    expect(inside(await box(menu), window)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(dots).toBeFocused();
    await dots.click();
    await page.getByRole('menuitem', { name: 'Event log…' }).click();
    const log = page.getByRole('dialog', { name: /Event log/ });
    await expect(log).toBeVisible();
    expect(inside(await box(log), window)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(log).toHaveCount(0);
  }
});

test('the switch in the menu lays the same game out again', async ({ page }) => {
  await matGame(page, LATE, { width: 1440, height: 900 });
  const hand = await page.locator(HAND).count();
  await page.getByRole('button', { name: 'Game menu' }).click();
  await page.getByRole('switch', { name: 'Playmat mode' }).click();
  await expect(page.locator('.mat-bar')).toHaveCount(0);
  await expect(page.locator('.rail #endturn-btn')).toBeVisible();
  await expect(page.locator('.bc[data-zone="hand"]')).toHaveCount(hand);
});

test('by keyboard: a card is played, the turn ended, and Escape backs out', async ({ page }) => {
  await matGame(page, plain());
  await page.locator(HAND).first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.bar-btns .bbtn.gold')).toHaveText('Play');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('end-turn')).toBeVisible();
  await page.locator(HAND).first().focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('p');
  await expect(page.locator(MINE)).toHaveCount(2);
  await page.waitForTimeout(900);
  await page.keyboard.press('e');
  await expect(label(page)).toHaveText('Opp turn');
});

test('axe finds nothing on the mat: idle, attacked, a trash and the menu', async ({ page }) => {
  const clean = async (what: string) => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
      what,
    ).toEqual([]);
  };
  await matGame(page, plain({ trash: many(5) }));
  await clean('idle');
  await page.locator('[data-zid="trash"]').click();
  await clean('trash');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Game menu' }).click();
  await clean('menu');
  await openMat(page, attacked());
  await nextDecision(page);
  await page.waitForTimeout(700);
  await clean('attacked');
});
