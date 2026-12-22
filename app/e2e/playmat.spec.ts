/**
 * Playmat mode (spec 2026-12-22): the game with no rail. The board takes the whole window, and the
 * midline plate has the last move, End turn and Rewind.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import { SCENARIOS } from '../src/play/setup/scenarios.ts';
import { chooseAttack, nextDecision, startGame } from './game-support.ts';
import { settledBox } from './support/drag.ts';

const LATE = 'scenario=late&seed=7&speed=step';
const SIDEWAYS = { width: 1180, height: 820 };
const UPRIGHT = { width: 1024, height: 1473 };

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

async function matGame(page: Page, query: string, size = SIDEWAYS, store = {}) {
  await page.setViewportSize(size);
  await page.addInitScript((more) => {
    window.localStorage.setItem('optcg.playmat.v1', 'on');
    for (const [k, v] of Object.entries(more as Record<string, string>))
      window.localStorage.setItem(k, v);
  }, store);
  await startGame(page, query);
  await expect(page.locator('.mat-plate').getByTestId('end-turn')).toBeVisible();
}

const box = async (l: Locator) => (await l.boundingBox())!;
type Box = Awaited<ReturnType<typeof box>>;
const hit = (a: Box, b: Box) =>
  a.x < b.x + b.width - 0.5 &&
  b.x < a.x + a.width - 0.5 &&
  a.y < b.y + b.height - 0.5 &&
  b.y < a.y + a.height - 0.5;
const inside = (a: Box, b: Box) =>
  a.x >= b.x - 0.5 &&
  a.y >= b.y - 0.5 &&
  a.x + a.width <= b.x + b.width + 0.5 &&
  a.y + a.height <= b.y + b.height + 0.5;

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
            const clip = t.parentElement!.getBoundingClientRect();
            // (Tags past a rested card's room are clipped.)
            const right = c.querySelector('.tags.below') ? Math.min(a.right, clip.right) : a.right;
            if (parseFloat(getComputedStyle(t).fontSize) < 11) out.push(`${t.textContent} is tiny`);
            for (const f of document.querySelectorAll('.board .bc > .bc-face')) {
              const b = f.getBoundingClientRect();
              const x = Math.min(right, b.right) - Math.max(a.left, b.left);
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
      return out;
    });
    expect(over).toEqual([]);
  });

test('End turn, and its key, wait while an attack is being aimed', async ({ page }) => {
  await matGame(page, LATE);
  const end = page.getByTestId('end-turn');
  await page.locator('[data-zone="my-row"].bc-leader').click();
  await chooseAttack(page);
  await expect(page.locator('[data-glyph="target"]').first()).toBeVisible();
  await expect(end).toBeDisabled();
  await expect(end).toContainText('after this choice');
  await end.click({ force: true });
  await page.keyboard.press('e');
  await page.waitForTimeout(300);
  await expect(page.locator('.mid-turn')).toContainText('Your turn');
  await expect(page.locator('[data-glyph="target"]').first()).toBeVisible();
  // Called off, both work again.
  await page.keyboard.press('Escape');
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
  await page.goto('./watch?start=1&seed=3');
  await expect(page.getByTestId('watch-panel')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.mat-plate')).toHaveCount(0);
});
