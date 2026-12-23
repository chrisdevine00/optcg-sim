/**
 * Playmat mode (spec 2026-12-22): the game with no rail. The board takes the whole window, and the
 * midline plate has the last move, End turn and Rewind.
 */
import { expect, test, type Page } from '@playwright/test';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import { chooseAttack, nextDecision, serveArt, startGame } from './game-support.ts';
import { settledBox } from './support/drag.ts';
import { spotOn } from './support/finger.ts';
import { box, hit, inside, matGame, SIDEWAYS, UPRIGHT, type Box } from './support/mat.ts';

const DISCLAIMER =
  'Unofficial fan tool. Not affiliated with or endorsed by Bandai, Shueisha or Toei Animation. One Piece and all card names, text and art belong to their respective owners.';
const LATE = 'scenario=late&seed=7&speed=step';

/** Rested cards, given DON!! and a filled Trash on both sides. */
const rested = () => {
  const s = structuredClone(SCENARIOS['late']!);
  s.p1.leader = { card: 'OP17-039', don: 2 };
  s.p1.characters = [{ card: 'OP17-040', rested: true, don: 1 }, 'OP17-044'];
  s.p1.trash = ['OP17-046', 'OP17-052'];
  s.p1.costArea = { active: 2, rested: 3 };
  s.p2.leader = { card: 'OP17-058', rested: true };
  s.p2.characters = [{ card: 'EB04-031', rested: true }, 'OP17-074'];
  s.p2.trash = ['OP17-073'];
  return `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}&seed=7&speed=step`;
};

test.beforeEach(({ page: _page }, info) => {
  test.skip(info.project.name !== '720p', 'sets its own sizes: one run is enough');
});

for (const [name, size] of [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
] as const)
  test(`${name}: no rail, bigger cards, and the controls on the midline`, async ({ page }) => {
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    await page.setViewportSize(size);
    await startGame(page, LATE);
    const before = (await box(leader)).width;
    await expect(page.locator('.mat-plate')).toHaveCount(0);

    await matGame(page, LATE, size);
    expect((await box(leader)).width).toBeGreaterThan(before * 1.15);
    expect(await box(page.locator('.board'))).toMatchObject(size);
    // The rail is not shown; its decision list and log stay for the keyboard and screen readers.
    const rail = page.locator('.rail');
    await expect(rail).toHaveClass(/mat-rail/);
    const r = await box(rail);
    expect(Math.max(r.width, r.height)).toBeLessThanOrEqual(1);
    await expect(page.locator('#decision-title')).toHaveText('Your Main phase');
    await expect(page.locator('.log-list')).toHaveCount(1);
    await expect(page.locator('#announce-polite')).toHaveCount(1);
    // Every control is on the screen, big enough for a finger.
    const window = { x: 0, y: 0, ...size };
    const end = page.getByTestId('end-turn');
    await expect(end).toContainText(/End turn/);
    await expect(end).toContainText(/\d+ can attack · 7 DON!! unused/);
    for (const c of [end, page.locator('#rewind-btn')]) {
      const b = await box(c);
      expect(inside(b, window)).toBe(true);
      expect(b.height).toBeGreaterThanOrEqual(44);
      // Its words fit in it.
      const words = c.locator('.lbl2, .sub');
      for (const w of await words.all()) expect(inside(await box(w), b)).toBe(true);
    }
    await expect(page.getByTestId('mat-last')).toBeVisible();
    await expect(page.locator('.mid-turn')).toContainText('Your turn');
    // One of each: no id twice, and no second End turn or Rewind to tab to.
    const ids = await page.locator('[id]').evaluateAll((els) => els.map((e) => e.id));
    expect(ids.length).toBe(new Set(ids).size);
    await expect(page.locator('.mat-rail').getByRole('button', { name: /End turn/ })).toHaveCount(
      0,
    );
    await expect(page.locator('.mat-rail #rewind-btn')).toHaveCount(0);
  });

test('upright: the whole hand, rested cards in their columns, counts on their own piles', async ({
  page,
}) => {
  await matGame(page, rested(), UPRIGHT);
  const window = { x: 0, y: 0, ...UPRIGHT };
  const hand = page.locator('[data-zone="hand"].bc');
  await expect(hand).toHaveCount(5);
  for (let i = 0; i < 5; i++) {
    expect(inside(await box(hand.nth(i)), window)).toBe(true);
    await expect(hand.nth(i)).toHaveCSS('transform', 'none');
  }
  await expect(page.locator('.hand-out')).toHaveCount(0);
  // Its marks are above the cards, clear of the cost row, and it ends short of the window.
  expect(
    UPRIGHT.height - ((await box(hand.first())).y + (await box(hand.first())).height),
  ).toBeGreaterThanOrEqual(8);
  const row = await box(page.locator('[data-zid="costArea"]'));
  for (const g of await page.locator('[data-zone="hand"] > :is(.glyph, .tags)').all())
    if (await g.isVisible()) expect(hit(await box(g), row)).toBe(false);
  // A rested card is turned, and stops before the next column.
  const slots = page.locator('[data-zone="my-chars"].bc, .slot.outline');
  const xs = [
    ...new Set(
      await slots.evaluateAll((e) => e.map((s) => Math.round(s.getBoundingClientRect().x))),
    ),
  ].sort((a, b) => a - b);
  const slot = Math.min(...xs.slice(1).map((x, i) => x - xs[i]!));
  const turned = page.locator('.bc.rested > .bc-face');
  await expect(turned).toHaveCount(3);
  for (let i = 0; i < 3; i++) {
    const b = await box(turned.nth(i));
    expect(b.width).toBeGreaterThan(b.height);
    expect(b.width).toBeLessThan(slot);
  }
  // Its given DON!! turn and shrink with it.
  const mine = page.locator('[data-zone="my-chars"].bc.rested');
  const face = await box(mine.locator('.bc-face'));
  const under = await box(mine.locator('.don-under'));
  for (const k of ['x', 'y', 'width', 'height'] as const) expect(under[k]).toBeCloseTo(face[k], 0);
});

for (const [name, size] of [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
] as const)
  test(`${name}: each count is on its own pile, and your DON!! fit their area`, async ({
    page,
  }) => {
    await matGame(page, rested(), size);
    const piles = page.locator('.board .z.trash');
    await expect(piles).toHaveCount(2);
    for (let i = 0; i < 2; i++)
      expect(inside(await box(piles.nth(i).locator('.plate')), await box(piles.nth(i)))).toBe(true);
    const cost = page.locator('[data-zid="costArea"]');
    const area = await box(cost);
    for (const part of await cost.locator('.tok, .dl').all())
      expect(inside(await box(part), area)).toBe(true);
    expect(
      hit(await box(cost.locator('.tok:not(.r)').first()), await box(cost.locator('.given'))),
    ).toBe(false);
    await expect(cost.locator('.given .vis')).toHaveText(/^\+3 given/);
  });

test('End turn on the plate is the panel’s: its warning, then the turn ends', async ({ page }) => {
  await matGame(page, 'scenario=lethalDemo&speed=4&opp=pirate&aibudget=iterations', SIDEWAYS, {
    'optcg.coach.v1': JSON.stringify({ blunder: true }),
  });
  await nextDecision(page);
  await expect(page.locator('[data-blunder]')).toHaveCount(1);
  const end = page.getByTestId('end-turn');
  await end.hover();
  await page.waitForTimeout(1500);
  await end.click();
  const note = page.locator('.blunder-note');
  await expect(note).toHaveCount(1);
  await expect(note).toBeVisible();
  await expect(end).toContainText('Commit anyway');
  expect(await end.getAttribute('aria-describedby')).toContain('blunder-note');
  expect(hit(await box(note), await box(end))).toBe(false);
  await end.click();
  await expect(note).toHaveCount(0);
  await expect(page.locator('.mid-turn')).toContainText('Opponent’s turn');
});

test('the opponent’s turn: End turn waits and the plate says who is thinking', async ({ page }) => {
  await matGame(page, 'scenario=late&seed=7&speed=4&opp=emperor');
  // Nothing has been played yet.
  await expect(page.locator('#rewind-btn')).toBeDisabled();
  const end = page.getByTestId('end-turn');
  await expect(end).toBeEnabled();
  await end.click();
  await expect(end).toBeDisabled();
  await expect(end).toContainText('on your turn');
  await expect(page.getByTestId('mat-last')).toContainText(/is thinking…/, { timeout: 15_000 });
  await expect(page.getByTestId('mat-last')).toHaveAccessibleName('Open the event log');
});

test('a decision that is not the Main phase: End turn waits, and the prompt leaves it clear', async ({
  page,
}) => {
  for (const size of [SIDEWAYS, UPRIGHT]) {
    await matGame(page, 'scenario=defend&speed=4', size);
    expect(await nextDecision(page)).toBe('main');
    const end = page.getByTestId('end-turn');
    const clear = async () => {
      await expect(page.locator('#decision')).toHaveClass(/floating/);
      await page.waitForTimeout(500);
      for (const over of await page.locator('#decision, .actionbar').all())
        for (const b of ['.mat-end', '.mat-rewind'])
          expect(hit(await box(over), await box(page.locator(b)))).toBe(false);
    };
    await page.locator('[data-zone="my-row"].bc-leader').click();
    await chooseAttack(page);
    await page.locator('[data-zone="opp-row"].bc-leader').click();
    // The confirm step is part of your Main phase, but the turn cannot end under it.
    await expect(end).toBeDisabled();
    await clear();
    await page.locator('#confirm-attack').click();
    expect(await nextDecision(page)).toBe('block');
    await expect(end).toBeDisabled();
    await expect(end).toContainText('after this choice');
    await clear();
  }
});

test('the turn plate stays clear of the last move and End turn, whatever it says', async ({
  page,
}) => {
  // What is drawn, not the boxes it is drawn in: words may run out of theirs.
  const drawn = (sel: string) =>
    page.locator(sel).evaluate((e) => {
      const rs = [e, ...e.querySelectorAll('*')]
        .filter((x) => !x.closest('.sr-only'))
        .map((x) => x.getBoundingClientRect())
        .filter((r) => r.width > 0);
      const x = Math.min(...rs.map((r) => r.left));
      const y = Math.min(...rs.map((r) => r.top));
      return {
        x,
        y,
        width: Math.max(...rs.map((r) => r.right)) - x,
        height: Math.max(...rs.map((r) => r.bottom)) - y,
      };
    });
  const clear = async (at: string) => {
    for (const words of ['Turn 12', 'Turn 12 (extra turn)']) {
      await page
        .locator('.turn-plate')
        .evaluate((e) => (e.firstChild!.nodeValue = 'Opponent’s turn'));
      await page.locator('.turn-no').evaluate((e, w) => {
        e.firstChild!.nodeValue = w.slice(0, 5);
        e.lastChild!.nodeValue = w.slice(5);
      }, words);
      const turn = await drawn('.mid-turn');
      for (const other of ['.mat-last-row', '.mat-end', '.mat-rewind'])
        expect(hit(turn, await box(page.locator(other))), `${at}, ${words}: ${other}`).toBe(false);
      // The step or phase now is always there, whole.
      const now = await box(page.locator('.stepper .cur'));
      expect(inside(now, turn), at).toBe(true);
    }
    // Real words are never cut short.
    const cut = await page.locator('.turn-no').evaluate((e) => {
      e.lastChild!.nodeValue = '12';
      return e.scrollWidth > e.clientWidth;
    });
    expect(cut, at).toBe(false);
  };
  // (Read only once the board has been laid out again for the new window.)
  const resize = async (size: { width: number; height: number }) => {
    await page.setViewportSize(size);
    await expect.poll(() => box(page.locator('.board'))).toMatchObject(size);
    await settledBox(page.locator('.mid-turn'));
  };
  const sizes = [SIDEWAYS, UPRIGHT, { width: 1024, height: 768 }, { width: 834, height: 1194 }];
  await matGame(page, 'scenario=defend&speed=4');
  expect(await nextDecision(page)).toBe('main');
  for (const size of sizes) {
    await resize(size);
    await clear(`Main phase ${size.width}×${size.height}`);
  }
  await page.setViewportSize(SIDEWAYS);
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await chooseAttack(page);
  await page.locator('[data-zone="opp-row"].bc-leader').click();
  await page.locator('#confirm-attack').click();
  expect(await nextDecision(page)).toBe('block');
  for (const size of sizes) {
    await resize(size);
    await expect(page.locator('.stepper .cur')).toContainText('Block');
    await clear(`battle ${size.width}×${size.height}`);
  }
});

for (const [name, size] of [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
  ['upright, shorter', { width: 1024, height: 1366 }],
] as const)
  test(`${name}: no tag or mark is laid over a card`, async ({ page }) => {
    await matGame(page, rested(), size);
    await expect(page.locator('.tags:visible').first()).toBeVisible();
    const over = await page.evaluate(() => {
      const tg = (cls: string, text: string) => `<span class="tg ${cls}">${text}</span>`;
      const don = tg('don', '<span class="d">◆</span>10');
      const power = tg('pow buff', '12000▲');
      const out: string[] = [];
      const seen = new Set<string>();
      const read = (words: Record<string, string>, round: string) => {
        const cards = [...document.querySelectorAll<HTMLElement>('.board .bc')].filter((c) =>
          c.querySelector('.tags'),
        );
        // (Upright marks and faces are compared: a tilted card's bounding box is bigger than it.)
        for (const c of cards) {
          c.style.transition = c.style.animation = 'none';
          if (c.matches('.bc-hand')) c.style.transform = 'none';
        }
        for (const c of cards) {
          const t = c.querySelector<HTMLElement>('.tags')!;
          const kind = ['side', 'below', 'above'].find((k) => t.classList.contains(k))!;
          t.innerHTML = words[kind]!;
        }
        for (const c of cards)
          for (const t of c.querySelectorAll('.tags > .tg')) {
            const a = t.getBoundingClientRect();
            // (Each kind was there to be measured, and all of its words are.)
            if (a.width > 0 && a.height > 0) seen.add(t.parentElement!.className);
            if (getComputedStyle(t.parentElement!).overflow !== 'visible')
              out.push(`${t.textContent} may be cut off`);
            if (parseFloat(getComputedStyle(t).fontSize) < 11) out.push(`${t.textContent} is tiny`);
            for (const f of document.querySelectorAll('.board .bc > .bc-face')) {
              const b = f.getBoundingClientRect();
              const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
              const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              if (x > 1 && y > 1)
                out.push(
                  `${round}: "${t.textContent}" of ${c.dataset.card} is ${Math.round(Math.min(x, y))} px over ${(f.parentElement as HTMLElement).dataset.card}`,
                );
            }
          }
      };
      const mark = tg('act', '▶');
      read(
        {
          side: mark + power + don,
          below:
            power +
            don +
            tg('rest', '⟳ <span class="rw">Rested</span>') +
            tg('attack', '⚔ attacking'),
          above: mark,
        },
        'numbers',
      );
      read(
        {
          side: tg('pow buff', '+4000') + tg('kw', 'Unblockable'),
          below: mark + tg('kw', 'Unblockable'),
          above: tg('cost buff', 'cost 2▼'),
        },
        'words',
      );
      read(
        {
          side: tg('cost debuff', 'cost 10▲') + tg('you', '✓ Selected'),
          below: tg('', 'New'),
          above: mark,
        },
        'states',
      );
      return { out, seen: [...seen].sort() };
    });
    expect(over.out).toEqual([]);
    expect(over.seen).toEqual(['tags above', 'tags below', 'tags side']);
  });

test('while an attack is being aimed the plate has Cancel, and no key ends the turn', async ({
  page,
}) => {
  await matGame(page, LATE);
  const end = page.getByTestId('end-turn');
  const cancel = page.locator('.mat-end').getByRole('button', { name: 'Cancel' });
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await chooseAttack(page);
  await expect(page.locator('[data-glyph="target"]').first()).toBeVisible();
  await expect(end).toHaveCount(0);
  await expect(cancel).toBeEnabled();
  await page.keyboard.press('e');
  await page.waitForTimeout(300);
  await expect(page.locator('.mid-turn')).toContainText('Your turn');
  await expect(page.locator('[data-glyph="target"]').first()).toBeVisible();
  // Called off, End turn is back; a second tap on Cancel is not one on it.
  await cancel.dblclick();
  await expect(page.locator('[data-glyph="target"]')).toHaveCount(0);
  await expect(page.locator('.mid-turn')).toContainText('Your turn');
  await expect(end).toBeEnabled();
  await page.keyboard.press('e');
  await expect(page.locator('.mid-turn')).toContainText('Opponent’s turn');
});

test('the hidden panels show only while the keyboard is in them', async ({ page }) => {
  await matGame(page, LATE);
  const rail = page.locator('.rail');
  const width = async () => (await box(rail)).width;
  // The game itself moves the focus to the decision; without the keyboard nothing shows.
  await page.locator('#decision-title').focus();
  expect(await width()).toBeLessThanOrEqual(1);
  // Tab from End turn goes on into the hidden panels, and the one with the focus shows.
  await page.getByTestId('end-turn').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('.mat-rail :focus')).toHaveCount(1);
  await expect.poll(width).toBeGreaterThan(300);
  // P, from the board, is the decision's panel.
  await page.locator('[data-zone="my-row"].bc-leader').focus();
  await page.keyboard.press('p');
  await expect(page.locator('#decision-title')).toBeFocused();
  const panel = await box(page.locator('#decision'));
  expect(inside(panel, { x: 0, y: 0, ...SIDEWAYS })).toBe(true);
  // The log is another panel: with the focus in it, it is the one that shows.
  await page.locator('.log-list').focus();
  await expect
    .poll(() => page.locator('.log').evaluate((e) => getComputedStyle(e.parentElement!).opacity))
    .toBe('1');
  await expect(page.locator('#decision')).toHaveCSS('opacity', '0');
  // A press on the board puts it away.
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await expect.poll(width).toBeLessThanOrEqual(1);
});

test('a tap shows a card’s actions and no preview over the board', async ({ page }) => {
  await matGame(page, LATE);
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
  await page.mouse.move(2, 400);
  await page.waitForTimeout(700);
  await expect(page.locator('.dock')).toHaveCount(0);
  // Details still opens it, off End turn and the card it is about.
  await page.getByRole('menuitem', { name: /Details/ }).click();
  const dock = await box(page.locator('.dock.pinned'));
  expect(hit(dock, await box(page.getByTestId('end-turn')))).toBe(false);
});

for (const [name, size] of [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
] as const)
  test(`${name}: DON!! and hand cards are dragged where the zones now are`, async ({ page }) => {
    await matGame(page, LATE, size);
    const drag = async (from: { x: number; y: number }, to: Box) => {
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x + 20, from.y - 20, { steps: 4 });
      await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
      await page.mouse.up();
    };
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    const don = await box(page.locator('[data-zid="costArea"] .tok:not(.r)').last());
    await drag({ x: don.x + don.width / 2, y: don.y + don.height / 2 }, await box(leader));
    await expect(leader.locator('.don-under i')).toHaveCount(1);
    const card = await box(page.locator('[data-zone="hand"][data-glyph="play"]').first());
    const name = (await page
      .locator('[data-zone="hand"][data-glyph="play"]')
      .first()
      .getAttribute('data-card'))!;
    await drag(
      { x: card.x + card.width / 2, y: card.y + 14 },
      await box(page.locator('[data-zone="my-chars"].bc').first()),
    );
    await expect(page.locator(`[data-zone="my-chars"].bc[data-card="${name}"]`)).toHaveCount(1);
  });

test('upright: a defense on a Character leaves the last move to be tapped', async ({ page }) => {
  const s = structuredClone(SCENARIOS['defend']!);
  s.p1.leader = 'OP17-039';
  s.p1.hand = ['OP17-055', 'OP17-056'];
  s.p1.characters = [{ card: 'OP17-040', rested: true }];
  await matGame(
    page,
    `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}&speed=4`,
    UPRIGHT,
  );
  expect(await nextDecision(page)).toBe('main');
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await chooseAttack(page);
  await page.locator('[data-zone="opp-chars"].bc.rested').click();
  await page.locator('#confirm-attack').click();
  expect(await nextDecision(page)).toMatch(/block|counter/);
  // (With the hand, held open here, the panel has all its choices; no bar repeats them.)
  await page.keyboard.down('r');
  const panel = page.locator('#decision');
  await expect(panel.getByRole('group', { name: 'Counter', exact: true })).toBeVisible();
  await page.waitForTimeout(700);
  await expect(page.locator('.actionbar')).toHaveCount(0);
  for (const k of ['.mat-last-row', '.mat-end', '.mat-rewind', '.mat-menu'])
    expect(hit(await box(panel), await box(page.locator(k))), k).toBe(false);
});

test('the page covers the whole screen only while the mat is on', async ({ page }) => {
  const meta = () => page.locator('meta[name="viewport"]').getAttribute('content');
  await page.setViewportSize(SIDEWAYS);
  await startGame(page, LATE);
  const normal = await meta();
  expect(normal).not.toContain('viewport-fit');
  await matGame(page, LATE);
  expect(await meta()).toBe(`${normal}, viewport-fit=cover`);
  // Too small for the mat: the normal layout, and the page as every other screen has it.
  await page.setViewportSize({ width: 1280, height: 600 });
  await expect(page.locator('.mat-plate')).toHaveCount(0);
  await expect(page.locator('.rail')).not.toHaveClass(/mat-rail/);
  expect(await meta()).toBe(normal);
});

test('screens that need the rail keep it', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
  await page.setViewportSize(SIDEWAYS);
  await serveArt(page);
  await page.goto('./tutorial?restart=1');
  await expect(page.getByRole('application', { name: /^Game board/ })).toBeVisible({
    timeout: 30_000,
  });
  await page.waitForTimeout(500);
  await expect(page.locator('.rail')).toBeVisible();
  await expect(page.locator('.mat-plate')).toHaveCount(0);
});

const menuButton = (page: Page) => page.getByRole('button', { name: 'Game menu' });
const openMenu = async (page: Page) => {
  await menuButton(page).click();
  await expect(page.getByRole('menu', { name: 'Game menu' })).toBeVisible();
};
const matSwitch = (page: Page) => page.getByRole('switch', { name: 'Playmat mode' });
/** One DON!! to your Leader, by keyboard: a move for the log. */
const giveDon = async (page: Page) => {
  await page.locator('[data-zone="my-row"].bc-leader').focus();
  await page.keyboard.press('+');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('spinbutton')).toHaveCount(0);
};

for (const [name, size] of [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
  ['short', { width: 1024, height: 768 }],
] as const)
  test(`${name}: the menu has the rail’s jobs, once each, on the screen`, async ({ page }) => {
    await matGame(page, LATE, size);
    const window = { x: 0, y: 0, ...size };
    const b = await box(menuButton(page));
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
    expect(b.x + b.y).toBeLessThan(40);
    await openMenu(page);
    const menu = page.locator('.game-menu');
    const panel = await box(menu);
    expect(inside(panel, window)).toBe(true);
    expect(hit(panel, await box(page.getByTestId('end-turn')))).toBe(false);
    const words = await menu.getByRole('menuitem').allTextContents();
    expect(new Set(words).size).toBe(words.length);
    for (const w of [
      'Event log…',
      'Rewind list…',
      'Fullscreen',
      'Settings…',
      'Concede…',
      'Leave the game (Home)',
    ])
      expect(words).toContain(w);
    await expect(matSwitch(page)).toHaveAttribute('aria-checked', 'true');
    for (const c of await menu.locator('button').all())
      expect((await box(c)).height).toBeGreaterThanOrEqual(44);
    expect((await menu.innerText()).trim().endsWith(DISCLAIMER)).toBe(true);
    await expect(menu).not.toContainText('bigger window');
    // The arrows reach the switch too, and the last line scrolls into the menu.
    await page.keyboard.press('ArrowUp');
    await expect(matSwitch(page)).toBeFocused();
    await menu.getByText(DISCLAIMER).scrollIntoViewIfNeeded();
    expect(inside(await box(menu.getByText(DISCLAIMER)), panel)).toBe(true);
    // A tap outside, or Escape, puts it away and gives the focus back.
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(menuButton(page)).toBeFocused();
    await openMenu(page);
    await page.mouse.click(size.width - 20, size.height - 20);
    await expect(menu).toHaveCount(0);
  });

test('the switch lays the board out again and keeps the game and the selection', async ({
  page,
}) => {
  await matGame(page, LATE);
  await giveDon(page);
  const state = async () => [
    await page.locator('main.play').getAttribute('data-ai-turns'),
    await page.locator('.log-ol').innerHTML(),
    await page.locator('[data-handle]').evaluateAll((e) => e.map((x) => x.outerHTML.length > 0)),
    page.url(),
  ];
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
  const before = await state();
  await openMenu(page);
  await matSwitch(page).click();
  await expect(page.locator('.rail')).not.toHaveClass(/mat-rail/);
  await expect(page.locator('.mat-plate')).toHaveCount(0);
  await expect(page.locator('.game-menu')).toHaveCount(0);
  await expect(menuButton(page)).toBeFocused();
  // The card is still selected.
  await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
  // (The rail's log has "Why?" for the AI's moves; this game has none yet.)
  expect(await state()).toEqual(before);
  // And on again, from the normal layout's menu, which has none of the mat's own items.
  await openMenu(page);
  await expect(page.getByRole('menuitem', { name: 'Event log…' })).toHaveCount(0);
  await expect(matSwitch(page)).toHaveAttribute('aria-checked', 'false');
  await matSwitch(page).click();
  await expect(page.locator('.mat-plate')).toHaveCount(1);
  await expect(page.getByRole('menuitem', { name: /^Attack/ })).toBeVisible();
  expect(await state()).toEqual(before);
});

test('the switch keeps an open prompt, which leaves the menu button clear', async ({ page }) => {
  await matGame(page, 'scenario=defend&speed=4');
  expect(await nextDecision(page)).toBe('main');
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await chooseAttack(page);
  await page.locator('[data-zone="opp-row"].bc-leader').click();
  const both = async () => {
    const title = await page.locator('#decision-title').textContent();
    for (const plates of [0, 1]) {
      await openMenu(page);
      await matSwitch(page).click();
      await expect(page.locator('.mat-plate')).toHaveCount(plates);
      await expect(page.locator('#decision')).toHaveClass(/floating/);
      await expect(page.locator('#decision-title')).toHaveText(title!);
    }
  };
  await expect(page.locator('#confirm-attack')).toBeVisible();
  await both();
  await page.locator('#confirm-attack').click();
  expect(await nextDecision(page)).toBe('block');
  await both();
});

for (const [name, size] of [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
] as const)
  test(`${name}: the last move opens the log at the newest line, back to the first`, async ({
    page,
  }) => {
    await matGame(page, 'scenario=late&seed=7&speed=4', size);
    for (let i = 0; i < 7; i++) await giveDon(page);
    await page.getByTestId('end-turn').click();
    await expect(page.locator('.mid-turn')).toContainText('Opponent’s turn');
    await nextDecision(page);
    const lines = await page.locator('.mat-rail .log-ol li').count();
    const first = await page.locator('.mat-rail .log-ol li').first().textContent();
    // The whole height a finger needs, and nothing else is under it.
    const last = page.getByTestId('mat-last');
    const b = await box(last);
    const high = await page.evaluate(
      ([x, y]) => {
        let n = 0;
        for (let k = y! - 60; k < y! + 60; k++)
          if (document.elementFromPoint(x!, k)?.closest('[data-testid="mat-last"]')) n++;
        return n;
      },
      [b.x + b.width / 2, b.y + b.height / 2],
    );
    expect(high).toBeGreaterThanOrEqual(44);
    await last.click();
    const log = page.getByRole('dialog', { name: 'Event log' });
    await expect(log).toBeVisible();
    const panel = await box(log);
    expect(inside(panel, { x: 0, y: 0, ...size })).toBe(true);
    expect(hit(panel, await box(page.getByTestId('end-turn')))).toBe(false);
    const rows = log.locator('.log-ol li');
    await expect(rows).toHaveCount(lines);
    const list = await box(log.locator('.log-list'));
    expect(inside(await box(rows.last()), list)).toBe(true);
    await log.locator('.log-list').evaluate((e) => (e.scrollTop = 0));
    expect(await rows.first().textContent()).toBe(first);
    expect(inside(await box(rows.first()), list)).toBe(true);
    // "Why?" is the coach's: off here, in the hidden log too.
    await expect(page.locator('.log-why')).toHaveCount(0);
    for (const r of await log.locator('.log-rw').all()) {
      const k = await box(r);
      expect(Math.min(k.width, k.height)).toBeGreaterThanOrEqual(44);
    }
    // A tap outside closes it, and does nothing else; so does Escape. The focus goes back.
    await page.mouse.click(size.width - 30, 200);
    await expect(log).toHaveCount(0);
    await expect(last).toBeFocused();
    await last.click();
    await page.keyboard.press('Escape');
    await expect(log).toHaveCount(0);
    await expect(last).toBeFocused();
    // Rewind to before a move, from its line.
    await last.click();
    await log.locator('.log-rw').first().click();
    await expect(log).toHaveCount(0);
    await expect(page.locator('[data-zone="my-row"].bc-leader .don-under i')).toHaveCount(0);
    await expect(page.locator('.mat-last-row')).toContainText('Rewound');
  });

test('Settings opens over the game and has the same switch', async ({ page }) => {
  await matGame(page, LATE);
  await giveDon(page);
  await openMenu(page);
  await page.getByRole('menuitem', { name: 'Settings…' }).click();
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  await expect(sheet.getByRole('heading', { name: 'Look' })).toBeVisible();
  // Nothing in it leaves the game.
  await expect(sheet.getByRole('link')).toHaveCount(0);
  await expect(page.locator('main')).toHaveCount(1);
  await sheet.getByRole('group', { name: 'Hint outlines' }).getByLabel('Off').check();
  await expect(page.locator('main.play')).toHaveClass(/no-hints/);
  await sheet.getByRole('group', { name: 'Playmat mode' }).getByLabel('Off').check();
  await expect(page.locator('.mat-plate')).toHaveCount(0);
  await sheet.getByRole('group', { name: 'Playmat mode' }).getByLabel('On').check();
  await expect(page.locator('.mat-plate')).toHaveCount(1);
  // The game takes a coach setting changed here, and does not save its old copy over it.
  await expect(page.locator('[data-blunder]')).toHaveCount(0);
  await sheet.getByLabel('Blunder warning').check();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await expect(menuButton(page)).toBeFocused();
  await expect(page.locator('[data-zone="my-row"].bc-leader .don-under i')).toHaveCount(1);
  await expect(page.locator('[data-blunder]')).toHaveCount(1);
  const saved = await page.evaluate(() => window.localStorage.getItem('optcg.coach.v1'));
  expect(JSON.parse(saved!)).toMatchObject({ blunder: true });
});

/** The settings, opened over the game. */
const openSettings = async (page: Page) => {
  await openMenu(page);
  await page.getByRole('menuitem', { name: 'Settings…' }).click();
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  await expect(sheet.getByRole('heading', { name: 'Look' })).toBeVisible();
  return sheet;
};

test('Settings over the game: what is meant for something in it does not close it', async ({
  page,
}) => {
  await matGame(page, LATE);
  const sheet = await openSettings(page);
  // Escape in the deck preview closes the preview.
  const open = sheet.getByTestId('deck-preview-open');
  await open.click();
  const preview = page.locator('dialog.pv');
  await expect(preview).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(preview).toHaveCount(0);
  await expect(sheet).toBeVisible();
  await expect(open).toBeFocused();
  // A file picker put away without a file sends `cancel` up from the input.
  for (const input of await sheet.locator('input[type="file"]').all())
    await input.dispatchEvent('cancel', { bubbles: true });
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
});

for (const [name, size] of [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
] as const)
  test(`${name}: Settings over the game is sized for a finger, and fills its dialog`, async ({
    page,
  }) => {
    await matGame(page, LATE, size, {
      'optcg.handson.v1': JSON.stringify({ on: true }),
      'optcg.coach.v1': JSON.stringify({ muted: ['lethal'] }),
    });
    const sheet = await openSettings(page);
    await sheet.getByRole('button', { name: 'Customize' }).click();
    await expect(sheet.locator('.set-handson-groups')).toBeVisible();
    // What a finger can land on for each control: its own box, its label's, or its hit area.
    const small = await sheet.evaluate((root) => {
      const out: string[] = [];
      const controls = root.querySelectorAll<HTMLElement>(
        'button, a, summary, select, input:not([type="radio"]), .set-seg label, .set-check label',
      );
      for (const el of controls) {
        el.scrollIntoView({ block: 'center' });
        const r = el.getBoundingClientRect();
        const x = r.left + Math.min(r.width / 2, 20);
        const y = r.top + r.height / 2;
        const mine = (px: number, py: number) => {
          const at = document.elementFromPoint(px, py);
          return !!at && (at === el || el.contains(at));
        };
        let high = 0;
        for (let d = -40; d <= 40; d++) if (mine(x, y + d)) high++;
        let wide = 0;
        if (r.width >= 44) wide = 44;
        else for (let d = -40; d <= 40; d++) if (mine(x + d, y)) wide++;
        // (Counted in whole pixels, so an edge between two may lose one.)
        if (high < 43 || wide < 43)
          out.push(`${el.tagName} ${el.id || el.textContent?.slice(0, 30)}: ${wide} x ${high}`);
      }
      return [controls.length, out] as const;
    });
    expect(small[0]).toBeGreaterThan(20);
    expect(small[1]).toEqual([]);
    // No empty strip beside the sections.
    const body = await box(sheet.locator('.modal-body'));
    const section = await box(sheet.locator('section').first());
    expect(body.x + body.width - (section.x + section.width)).toBeLessThan(24);
  });

test('the focus goes back to a control that was tapped in Safari, which does not focus it', async ({
  page,
}) => {
  await matGame(page, LATE);
  // As WebKit does: a press on a button leaves the focus where it was.
  await page.evaluate(() =>
    document.addEventListener('mousedown', (e) => {
      if ((e.target as Element).closest('button')) e.preventDefault();
    }),
  );
  // Its name says what it does, whatever it shows; what it shows is its description.
  const last = page.getByRole('button', { name: 'Open the event log', exact: true });
  await expect(last).toHaveAccessibleDescription(/^Last move: ./);
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await page.getByRole('menuitem', { name: /^Attack/ }).click();
  await expect(last).toHaveAccessibleDescription('Tap a lit card to attack it');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.getByTestId('mat-last').click();
  await expect(page.getByRole('dialog', { name: 'Event log' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('mat-last')).toBeFocused();
  await openMenu(page);
  await page.keyboard.press('Escape');
  await expect(menuButton(page)).toBeFocused();
  await openSettings(page);
  await page.keyboard.press('Escape');
  await expect(menuButton(page)).toBeFocused();
});

test('new lines while the log is scrolled back: the button to them is sized for a finger', async ({
  page,
}) => {
  await matGame(page, 'scenario=late&seed=7&speed=1');
  for (let i = 0; i < 7; i++) await giveDon(page);
  await page.getByTestId('end-turn').click();
  await expect(page.locator('.mid-turn')).toContainText('Opponent’s turn');
  await page.getByTestId('mat-last').click();
  const log = page.getByRole('dialog', { name: 'Event log' });
  await log.locator('.log-list').evaluate((e) => (e.scrollTop = 0));
  const fresh = log.locator('.log-new');
  await expect(fresh).toBeVisible();
  const b = await box(fresh);
  expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
  expect(inside(b, await box(log))).toBe(true);
  await fresh.click();
  await expect(fresh).toHaveCount(0);
});

test('the Settings page has the switch, and a game follows it', async ({ page }) => {
  await page.setViewportSize(SIDEWAYS);
  await serveArt(page);
  await page.goto('./settings');
  const group = page.getByRole('group', { name: 'Playmat mode' });
  await expect(group.getByLabel('Off')).toBeChecked();
  await group.getByLabel('On').check();
  await startGame(page, LATE);
  await expect(page.locator('.mat-plate')).toHaveCount(1);
  await page.goto('./settings');
  await group.getByLabel('Off').check();
  await startGame(page, LATE);
  await expect(page.locator('.mat-plate')).toHaveCount(0);
});

test('too small for the mat: the normal layout, and the menu says why', async ({ page }) => {
  await matGame(page, LATE);
  await page.setViewportSize({ width: 1280, height: 600 });
  await expect(page.locator('.mat-plate')).toHaveCount(0);
  await openMenu(page);
  const menu = page.locator('.game-menu');
  await expect(menu).toContainText('Playmat mode needs a bigger window');
  await expect(matSwitch(page)).toHaveAttribute('aria-checked', 'true');
  expect(inside(await box(menu), { x: 0, y: 0, width: 1280, height: 600 })).toBe(true);
  // Turned on here, it stays open to say so.
  await matSwitch(page).click();
  await expect(menu).not.toContainText('bigger window');
  await matSwitch(page).click();
  await expect(menu).toContainText('Playmat mode needs a bigger window');
});

test('the coach is off: no controls, no keys, nothing said', async ({ page }) => {
  await matGame(page, LATE, SIDEWAYS, {
    'optcg.coach.v1': JSON.stringify({ alwaysOn: 2, alerts: true, donMath: true, expanded: true }),
  });
  for (const name of [/^Hint/, /^Why/, /^Lethal/, /^Math/, /^Tempo/, /^Combos/])
    await expect(
      page.getByRole('button', { name }).or(page.getByRole('tab', { name })),
    ).toHaveCount(0);
  await expect(page.locator('main.play')).not.toHaveClass(/no-hints/);
  const said = async () => (await page.locator('#announce-polite').textContent()) ?? '';
  // (A background check would have spoken by now.)
  await page.waitForTimeout(2500);
  const before = await said();
  await page.locator('[data-zone="my-row"].bc-leader').focus();
  for (const key of ['l', 'c', 'h', 'w']) await page.keyboard.press(key);
  await page.waitForTimeout(2500);
  expect(await said()).toBe(before);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.tg.pick')).toHaveCount(0);
  // The sheet lists only keys that do something here.
  await page.keyboard.press('?');
  const sheet = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
  await expect(sheet).toContainText('End turn');
  await expect(sheet).not.toContainText('Why?');
});

for (const [name, size] of [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
] as const)
  test(`${name}: the Trash and the concede question are on the mat, clear of End turn`, async ({
    page,
  }) => {
    await matGame(page, rested(), size);
    const window = { x: 0, y: 0, ...size };
    const end = await box(page.getByTestId('end-turn'));
    for (const i of [0, 1]) {
      const pile = page.locator('.board .z.trash').nth(i);
      await pile.click();
      const trash = page.getByRole('dialog', { name: /trash ·/ });
      const panel = await box(trash);
      expect(inside(panel, window)).toBe(true);
      expect(panel.height).toBeGreaterThan(200);
      expect(hit(panel, end)).toBe(false);
      // A card's details open beside the list, not under it.
      await trash.locator('.trash-list button').first().click();
      const dock = page.locator('.dock.pinned');
      const d = await box(dock);
      expect(hit(d, panel)).toBe(false);
      expect(
        await dock.evaluate(
          (e, [x, y]) => e.contains(document.elementFromPoint(x!, y!)),
          [d.x + d.width / 2, d.y + d.height / 2],
        ),
      ).toBe(true);
      await dock.getByRole('button', { name: /^Close/ }).click();
      await expect(dock).toHaveCount(0);
      await expect(trash).toBeVisible();
      await page.mouse.click(size.width / 2, size.height - 20);
      await expect(trash).toHaveCount(0);
    }
    await openMenu(page);
    await page.getByRole('menuitem', { name: 'Concede…' }).click();
    const ask = page.getByRole('dialog', { name: 'Concede this game?' });
    expect(inside(await box(ask), window)).toBe(true);
    for (const b of await ask.locator('button').all())
      expect((await box(b)).height).toBeGreaterThanOrEqual(44);
    await ask.getByRole('button', { name: 'Keep playing' }).click();
    await expect(ask).toHaveCount(0);
    await expect(menuButton(page)).toBeFocused();
  });

for (const [name, size] of [
  ['sideways', SIDEWAYS],
  ['upright', UPRIGHT],
] as const)
  test(`${name}, hotseat: the curtain covers the mat, and a veiled hand stays hidden`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.addInitScript(() => window.localStorage.setItem('optcg.playmat.v1', 'on'));
    await startGame(page, 'scenario=leak&speed=4');
    const curtain = page.locator('.curtain');
    const exposed = () =>
      page.evaluate(() =>
        [
          document.body.textContent,
          ...[...document.body.querySelectorAll('*')].flatMap((e) =>
            [...e.attributes].map((a) => a.value),
          ),
        ].join(' '),
      );
    await expect(curtain).toBeVisible();
    await expect(page.locator('.mat-plate')).toHaveCount(1);
    for (const sel of ['.mat-menu', '.mat-end', '.mat-rewind', '.mat-last-row']) {
      const b = await box(page.locator(sel));
      expect(
        await page.evaluate(
          ([x, y]) => !!document.elementFromPoint(x!, y!)?.closest('.curtain'),
          [b.x + b.width / 2, b.y + b.height / 2],
        ),
        sel,
      ).toBe(true);
    }
    for (const n of ['Hajrudin', 'Vergo', 'Urashima', 'Babanuki'])
      expect(await exposed()).not.toContain(n);
    await curtain.locator('button').click();
    await page.locator('[data-zone="my-row"].bc-leader').click();
    await chooseAttack(page);
    await page.locator('[data-zone="opp-row"].bc-leader').click();
    await page.locator('#confirm-attack').click();
    expect(await nextDecision(page)).toBe('block');
    await expect(page.locator('.hand-veil')).toBeVisible();
    // Nor through the menu or the log, and nothing can be rewound past the veil.
    await page.getByTestId('mat-last').click();
    await expect(page.getByRole('dialog', { name: 'Event log' })).toBeVisible();
    await expect(page.locator('.log-rw')).toHaveCount(0);
    for (const n of ['Hajrudin', 'Vergo', 'Urashima', 'Babanuki'])
      expect(await exposed()).not.toContain(n);
    await page.keyboard.press('Escape');
    await openMenu(page);
    await expect(page.getByRole('menuitem', { name: 'Rewind list…' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

test('screens that keep their rail do not offer the switch', async ({ page }) => {
  await page.setViewportSize(SIDEWAYS);
  await serveArt(page);
  await page.goto('./tutorial?restart=1');
  await expect(menuButton(page)).toBeVisible({ timeout: 30_000 });
  await openMenu(page);
  await expect(matSwitch(page)).toHaveCount(0);
});

for (const size of [
  SIDEWAYS,
  UPRIGHT,
  { width: 1133, height: 744 },
  { width: 1024, height: 768 },
  { width: 834, height: 1112 },
])
  test(`${size.width}x${size.height}: the board’s own buttons are a finger’s size, and "Spread hand" is clear of the hand`, async ({
    page,
  }) => {
    const s = structuredClone(SCENARIOS['late']!);
    s.p1.hand = Array.from({ length: 12 }, () => 'OP17-046');
    await matGame(
      page,
      `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}&seed=7&speed=step`,
      size,
    );
    const spread = page.locator('.hand-out');
    const b = await box(spread);
    expect(b.height).toBeGreaterThanOrEqual(44);
    expect(b.width).toBeGreaterThanOrEqual(44);
    expect(inside(b, { x: 0, y: 0, ...size })).toBe(true);
    const hand = page.locator('[data-zone="hand"].bc');
    await expect(hand).toHaveCount(12);
    for (const c of await hand.all()) expect(hit(await box(c), b)).toBe(false);
    for (const m of await page.locator('[data-zone="hand"] > :is(.glyph, .tags)').all())
      if (await m.isVisible()) expect(hit(await box(m), b)).toBe(false);
    for (const z of await page.locator('.board .z:not([data-zid="costArea"])').all())
      expect(hit(await box(z), b), await z.innerText()).toBe(false);
    for (const n of await page.locator('[data-zid="costArea"] :is(.tok, .given)').all())
      expect(hit(await box(n), b)).toBe(false);
    // Cards aside, and what a press does nothing on (names, counts, the turn: there for the keyboard).
    const small = await page
      .locator('.board button:not(.bc, .oppid, .opphand, .mid-turn, .dl.given)')
      .evaluateAll((all) =>
        all.flatMap((e) => {
          const r = e.getBoundingClientRect();
          const after = getComputedStyle(e, '::after');
          const more = after.content === 'none' ? 0 : Math.min(0, parseFloat(after.top) || 0);
          return Math.min(r.width, r.height - 2 * more) < 43.5
            ? [`${e.className}: ${Math.round(r.width)} x ${Math.round(r.height)}`]
            : [];
        }),
      );
    expect(small).toEqual([]);
    // It takes its own press.
    await page.mouse.click(b.x + b.width / 2, b.y + 2);
    await expect(page.locator('.bc.bc-spread').first()).toBeVisible();
  });

for (const size of [
  SIDEWAYS,
  UPRIGHT,
  { width: 1133, height: 744 },
  { width: 1024, height: 768 },
  { width: 834, height: 1112 },
])
  test(`${size.width}x${size.height}: a card’s bar is sized for a finger, off its card and the plate`, async ({
    page,
  }) => {
    const s = structuredClone(SCENARIOS['late']!);
    // A Leader with an ability of its own, so with the most buttons.
    s.p1.leader = 'OP12-081';
    s.p1.characters = ['OP17-040', 'OP17-044', 'OP17-040', 'OP17-044', 'OP17-040'];
    await matGame(
      page,
      `scenario=json:${Buffer.from(JSON.stringify(s)).toString('base64url')}&seed=7&speed=step`,
      size,
    );
    const bar = page.locator('.actionbar');
    const plate = page.locator('.mat-btn, .mat-last-row, .mat-menu');
    for (const [zone, n] of [
      ['my-row', 1],
      ['my-chars', 5],
      ['hand', 5],
    ] as const) {
      const cards = page.locator(`[data-zone="${zone}"]:is(.bc-leader, .bc-characters, .bc-hand)`);
      await expect(cards).toHaveCount(n);
      for (let i = 0; i < n; i++) {
        const card = cards.nth(i);
        // (Where the card itself is on top: the one beside it may be raised over it.)
        const at = await spotOn(card);
        await page.mouse.click(at.x, at.y);
        await expect(card).toHaveClass(/selected/);
        await settledBox(bar);
        const b = await box(bar);
        const what = `${zone} ${i}`;
        expect(inside(b, { x: 0, y: 0, ...size }), what).toBe(true);
        for (const c of [card, ...(await plate.all())])
          expect(hit(b, await box(c)), `${what} over ${await c.getAttribute('class')}`).toBe(false);
        for (const m of await bar.getByRole('menuitem').all()) {
          const { width, height } = await box(m);
          expect(Math.min(width, height), `${what}: ${await m.innerText()}`).toBeGreaterThan(43.5);
        }
        await page.keyboard.press('Escape');
        await expect(bar).toHaveCount(0);
      }
    }
  });
