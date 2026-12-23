/**
 * M11 Track D (board.md revision 4): the playmat arrangement, clean full cards with tags beside them,
 * the "Card faces" setting, the peeking hand, the card detail view, drag and drop, and the deck's
 * chosen artwork on the board. Fixed scenario and seed; no clock is asserted.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import meta from '../../docs/research/meta-lists.json' with { type: 'json' };
import { serveArt, startGame } from './game-support.ts';

const LATE = 'scenario=late&seed=7&speed=step';
const box = async (page: Page, sel: string) => (await page.locator(sel).first().boundingBox())!;
/**
 * Every card lands with fx-card-in (play/fx.css, 320 ms on --ease-pop): it scales and overshoots, so
 * a Leader is up to 1.5 px off its place before it settles. Read boxes once the cards have landed.
 */
const landed = (page: Page) =>
  page.locator('.board').evaluate((board) =>
    Promise.allSettled(
      board
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished),
    ),
  );
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.describe('M11 board', () => {
  test('the playmat arrangement: zones where the playsheet puts them', async ({ page }) => {
    await startGame(page, LATE);
    await expect(page.locator('.board.playmat')).toBeVisible();
    await landed(page);
    const vw = page.viewportSize()!;
    const life = await box(page, '[data-zid="life"]');
    const leader = await box(page, '[data-zone="my-row"].bc-leader');
    const deck = await box(page, '[data-zid="deck"]');
    const trash = await box(page, '[data-zid="trash"]');
    const don = await box(page, '[data-zid="donDeck"]');
    const cost = await box(page, '[data-zid="costArea"]');
    const chars = await box(page, '[data-zone="my-chars"].bc');
    const hand = await box(page, '[data-zone="hand"].bc');
    // Character area nearest the midline, then the Leader row, then the cost row along your edge.
    expect(chars.y).toBeLessThan(leader.y);
    expect(leader.y + leader.height).toBeLessThanOrEqual(cost.y);
    // Life at the left beside both rows; DON!! deck under it; Deck at the right; Trash under the Deck.
    expect(life.x + life.width).toBeLessThan(leader.x);
    expect(life.y).toBeLessThanOrEqual(chars.y);
    expect(life.y + life.height).toBeGreaterThanOrEqual(leader.y + leader.height - 1);
    expect(don.y).toBeGreaterThanOrEqual(life.y + life.height);
    expect(deck.x).toBeGreaterThan(leader.x + leader.width);
    expect(trash.y).toBeGreaterThanOrEqual(deck.y + deck.height);
    expect(Math.abs(trash.x - deck.x)).toBeLessThanOrEqual(1);
    // The hand peeks from the bottom edge: its cards reach past the viewport.
    expect(hand.y + hand.height).toBeGreaterThan(vw.height);
    expect(hand.y).toBeGreaterThan(cost.y + cost.height);
  });

  test('a short window keeps the single Leader row (board.md §6.3)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await startGame(page, LATE);
    await expect(page.locator('.board.rows')).toBeVisible();
    await expect(page.locator('.board.playmat')).toHaveCount(0);
  });

  test('full cards are clean: nothing is drawn on the card, tags sit beside it', async ({
    page,
  }) => {
    await startGame(page, LATE);
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    await expect(leader.locator('.face')).toHaveAttribute('data-faces', 'full');
    await expect(leader.locator('.face')).toHaveAttribute('data-art', 'image');
    // No plate, chip or corner glyph is visible on any board or hand card.
    for (const sel of ['.board .bc > .bp', '.board .bc > .cchip', '.board .bc > .glyph'])
      expect(
        await page
          .locator(sel)
          .evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').length),
      ).toBe(0);
    // The scan covers the whole face.
    await landed(page);
    const face = await box(page, '[data-zone="my-row"].bc-leader .face');
    const img = await box(page, '[data-zone="my-row"].bc-leader .face img');
    expect(Math.round(img.width)).toBe(Math.round(face.width));
    expect(Math.round(img.height)).toBe(Math.round(face.height));
    // A lit card's action tag is beside the card, outside its box.
    const card = await box(page, '[data-zone="my-row"].bc-leader');
    const tag = await box(page, '[data-zone="my-row"].bc-leader .tags .tg.act');
    expect(tag.x).toBeGreaterThanOrEqual(card.x + card.width);
    // Giving a DON!! changes the power: the new value and the DON!! count appear as tags, not on the card.
    await page.locator('.costarea .rowbtn.legal').click();
    await leader.click();
    await expect(leader.locator('.tags .tg.pow.buff')).toHaveText('6000▲');
    await expect(leader.locator('.tags .tg.don')).toContainText('1');
    const pow = await box(page, '[data-zone="my-row"].bc-leader .tags .tg.pow');
    expect(pow.x).toBeGreaterThanOrEqual(card.x + card.width);
    // The accessible name still carries everything.
    await expect(leader).toHaveAccessibleName(/6000 power/);
  });

  test('a card with no image keeps its plates (the print is not there to read)', async ({
    page,
  }) => {
    await page.route(/optcgapi\.com/, (r) => r.abort());
    await page.goto('./play?scenario=late&seed=7&speed=step&opp=rookie&start=1');
    await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    await expect(leader.locator('.face')).toHaveAttribute('data-art', 'text');
    await expect(leader.locator('.bp.pow')).toBeVisible();
    await expect(leader.locator('.tags')).toBeHidden();
  });

  test('Settings: Card faces switches the board, and the choice is kept', async ({ page }) => {
    await serveArt(page);
    await page.goto('./settings');
    const group = page.getByRole('group', { name: 'Card faces' });
    await expect(group.getByRole('radio', { name: 'Full card' })).toBeChecked();
    await group.getByRole('radio', { name: 'Art window' }).check();
    await expect(
      page.getByRole('status').filter({ hasText: 'Card faces: Art window.' }),
    ).toBeVisible();
    await startGame(page, LATE);
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    await expect(leader.locator('.face')).toHaveAttribute('data-faces', 'window');
    await expect(leader.locator('.bp.pow')).toBeVisible();
    await expect(leader.locator('.face-name')).toBeVisible();
    await expect(leader.locator('.tags')).toBeHidden();
    await page.goto('./settings');
    await expect(page.getByRole('radio', { name: 'Art window' })).toBeChecked();
    await page.getByRole('radio', { name: 'Text first' }).check();
    await startGame(page, LATE);
    await expect(page.locator('[data-zone="my-row"].bc-leader .face')).toHaveAttribute(
      'data-faces',
      'text',
    );
    await expect(page.locator('[data-zone="my-row"].bc-leader .face-type')).toBeVisible();
  });

  test('Card faces reaches the whole app: the card browser, Meta tiles and guides follow it', async ({
    page,
  }) => {
    // The owner's word (2026-11-28): full card art is the default everywhere, not only on the board.
    await serveArt(page);
    await page.goto('./cards?set=OP-17');
    const face = page.getByRole('button', { name: /, OP17-039,/ }).locator('.face');
    await expect(face).toHaveAttribute('data-faces', 'full');
    await expect(face).toHaveAttribute('data-art', 'image');
    // The scan covers the whole tile, frame and all.
    const art = (await face.locator('.face-art').boundingBox())!;
    const whole = (await face.boundingBox())!;
    expect(Math.abs(art.height - whole.height)).toBeLessThanOrEqual(1);
    await page.goto('./meta');
    const tileArt = page.locator('.meta-tile-art').first();
    await expect(tileArt).toHaveAttribute('data-faces', 'full');
    const t = (await tileArt.boundingBox())!;
    expect(Math.round(t.height)).toBe(Math.round((t.width * 88) / 63));
    await page.goto('./meta/EB02-010');
    await expect(page.locator('img.meta-chip-art').first()).toHaveAttribute('data-faces', 'full');
    // The setting still switches them all.
    await page.goto('./settings');
    await page.getByRole('radio', { name: 'Art window' }).check();
    await page.goto('./cards?set=OP-17');
    await expect(
      page.getByRole('button', { name: /, OP17-039,/ }).locator('.face'),
    ).toHaveAttribute('data-faces', 'window');
    await page.goto('./meta');
    await expect(page.locator('.meta-tile-art').first()).toHaveAttribute('data-faces', 'window');
  });

  test('the hand peeks, and a hovered or focused card slides up whole', async ({ page }) => {
    await startGame(page, LATE);
    const vh = page.viewportSize()!.height;
    const card = page.locator('[data-zone="hand"].bc').nth(1);
    const rest = (await card.boundingBox())!;
    expect(rest.y + rest.height).toBeGreaterThan(vh);
    await page.mouse.move(rest.x + rest.width / 2, rest.y + 12);
    await expect
      .poll(async () => {
        const b = (await card.boundingBox())!;
        return b.y + b.height;
      })
      .toBeLessThanOrEqual(vh);
    // It keeps its hover while the pointer is in the space it left (no flicker at the screen edge).
    await page.mouse.move(rest.x + rest.width / 2, vh - 2);
    await page.waitForTimeout(300);
    const held = (await card.boundingBox())!;
    expect(held.y + held.height).toBeLessThanOrEqual(vh);
    await page.mouse.move(5, 5);
    await card.focus();
    await expect
      .poll(async () => {
        const b = (await card.boundingBox())!;
        return b.y + b.height;
      })
      .toBeLessThanOrEqual(vh);
  });

  test('a click on your card shows its action bar and keeps its preview; Details moves focus into it', async ({
    page,
  }) => {
    await startGame(page, LATE);
    const playable = page.locator('[data-zone="hand"][data-glyph="play"]').first();
    await playable.click();
    const dialog = page.getByRole('dialog', { name: /^Card details: / });
    const bar = page.getByRole('menu', { name: /^Actions for / });
    // The card's actions are buttons attached to the card (board.md §4.2, PD-9). Its preview stays
    // beside it (one view since 2026-11-30): no centred view, nothing covers the board.
    await expect(bar.getByRole('menuitem', { name: /^Play/ })).toBeFocused();
    await expect(dialog).toBeVisible();
    await expect(dialog).not.toHaveAttribute('aria-modal', 'true');
    await expect(page.locator('.detail-scrim')).toHaveCount(0);
    // The bar sits beside the card, not on it, inside the board, with 24 px targets (WCAG 2.5.8).
    // (The hand slides up under the selection; the bar follows it.) Above the card when there is
    // room; when a card the player may need is in the way (their Leader, just above a lifted hand
    // card at 1280x720), to its side. Either way it never covers the card it belongs to.
    await expect
      .poll(async () => {
        const bb = (await bar.boundingBox())!;
        const cb = (await playable.boundingBox())!;
        const above = bb.y + bb.height <= cb.y + 1;
        const below = bb.y >= cb.y + cb.height - 1;
        const beside = bb.x >= cb.x + cb.width - 1 || bb.x + bb.width <= cb.x + 1;
        return above || below || beside;
      })
      .toBe(true);
    for (const item of await bar.getByRole('menuitem').all())
      expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(24);
    expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations).toEqual([]);
    // The kept preview: the scan and the text in our own type; no actions inside.
    await expect(dialog.locator('#dock-text-body')).not.toBeEmpty();
    await expect(dialog.getByRole('menuitem')).toHaveCount(0);
    // Details moves focus into it, so it is read; Escape closes it and gives focus back.
    await bar.getByRole('menuitem', { name: 'Details' }).click();
    await expect(dialog.getByRole('button', { name: 'Close (Escape)' })).toBeFocused();
    expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    // The card is still selected and its bar has focus again; Escape then drops the selection.
    expect(await bar.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(bar).toHaveCount(0);
    await expect(playable).toBeFocused();
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
    // An opponent's card: its preview stays too, with nothing to do; a click leaves focus alone.
    const theirs = page.locator('[data-zone="opp-row"].bc-leader');
    await theirs.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('menuitem')).toHaveCount(0);
    await expect(theirs).toBeFocused();
    // The board under it keeps working: End turn is not covered or inert.
    await expect(page.locator('#endturn-btn')).toBeEnabled();
    await dialog.getByRole('button', { name: 'Close (Escape)' }).click();
    await expect(page.locator('.dock')).toHaveCount(0);
  });

  test('attack from the action bar: Attack, tap a target, Confirm on the card; Cancel steps out', async ({
    page,
  }) => {
    await startGame(page, LATE);
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    const target = page.locator('[data-zone="opp-row"].bc-leader');
    const bar = page.getByRole('menu', { name: /^Actions for / });
    await leader.click();
    await bar.getByRole('menuitem', { name: /^Attack/ }).click();
    await expect(target).toHaveAttribute('data-glyph', 'target');
    await expect(bar).toContainText('Choose a target');
    // Cancel leaves nothing selected and nothing declared.
    await bar.getByRole('menuitem', { name: 'Cancel' }).click();
    await expect(bar).toHaveCount(0);
    await expect(page.locator('.bc.selected')).toHaveCount(0);
    // Again, through to Confirm: the button on the card changes from Attack to Confirm.
    await leader.click();
    await bar.getByRole('menuitem', { name: /^Attack/ }).click();
    await target.click();
    const confirm = bar.getByRole('menuitem', { name: /^Confirm attack on / });
    await expect(confirm).toContainText('Confirm');
    await expect(bar.getByRole('menuitem', { name: /^Attack/ })).toHaveCount(0);
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
    expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations).toEqual([]);
    await confirm.click();
    await expect(
      page
        .locator('.log-row')
        .filter({ hasText: /attacks/ })
        .first(),
    ).toBeVisible();
    await expect(bar).toHaveCount(0);
  });

  test('a line drawn from the card aims the attack; the card then carries Confirm', async ({
    page,
  }) => {
    await startGame(page, LATE);
    const from = (await page.locator('[data-zone="my-row"].bc-leader').boundingBox())!;
    const to = (await page.locator('[data-zone="opp-row"].bc-leader').boundingBox())!;
    const bar = page.getByRole('menu', { name: /^Actions for / });
    const line = async () => {
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
      await page.mouse.up();
    };
    // Straight from the card, with nothing pressed first.
    await line();
    await expect(bar.getByRole('menuitem', { name: /^Confirm attack on / })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await expect(bar).toHaveCount(0);
    // And after pressing Attack: the line chooses the target, and still stops at Confirm.
    await page.locator('[data-zone="my-row"].bc-leader').click();
    await bar.getByRole('menuitem', { name: /^Attack/ }).click();
    await line();
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
    await bar.getByRole('menuitem', { name: /^Confirm attack on / }).click();
    await expect(
      page
        .locator('.log-row')
        .filter({ hasText: /attacks/ })
        .first(),
    ).toBeVisible();
  });

  test('the action bar and the detail view by keyboard: keys stay inside the view, Escape leaves nothing selected', async ({
    page,
  }) => {
    await startGame(page, LATE);
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    const bar = page.getByRole('menu', { name: /^Actions for / });
    await leader.focus();
    await page.keyboard.press('Enter');
    await expect(bar.getByRole('menuitem', { name: /^Attack/ })).toBeFocused();
    // Arrow keys move along the bar.
    await page.keyboard.press('ArrowRight');
    expect(await bar.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    await expect(bar.getByRole('menuitem', { name: /^Attack/ })).not.toBeFocused();
    // I moves focus into the kept preview from the bar.
    await page.keyboard.press('i');
    const dialog = page.getByRole('dialog', { name: /^Card details: / });
    await expect(dialog.getByRole('button', { name: 'Close (Escape)' })).toBeFocused();
    // A press on the scan keeps the keys working: Escape still closes (review R3).
    await dialog.locator('.dock-art').click({ position: { x: 40, y: 40 } });
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    // Focus is back on the bar; Escape there drops the selection and returns to the card.
    expect(await bar.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(bar).toHaveCount(0);
    await expect(leader).toBeFocused();
    await expect(page.locator('.bc.selected')).toHaveCount(0);
    // A: the attack key from the bar starts targeting.
    await leader.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('a');
    await expect(page.locator('[data-zone="opp-row"].bc-leader')).toHaveAttribute(
      'data-glyph',
      'target',
    );
  });

  test('the card preview has one place, in the rail, never over the board; it follows the selection and closes', async ({
    page,
  }) => {
    await startGame(page, LATE);
    const preview = page.locator('.dock');
    const bar = preview.locator('.dock-bar');
    /** The preview is right of the board: it covers no card and no zone (owner, 2026-12-09). */
    const inRail = async () => {
      const box = (await preview.boundingBox())!;
      const board = (await page.locator('.zone.midline').boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(board.x + board.width);
      for (const el of await page.locator('.board .bc, .board .costarea, .board .dondeck').all()) {
        const b = await el.boundingBox();
        if (b) expect(b.x + b.width).toBeLessThanOrEqual(box.x);
      }
      return box;
    };
    // A passing preview, by hover.
    await page.locator('[data-zone="opp-row"].bc-leader').hover();
    await expect(preview).toBeVisible();
    const home = await inRail();
    // A preview that stays, by selecting a card: the same place, and no bar to drag it by.
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    await leader.click();
    await expect(page.locator('.dock.pinned')).toBeVisible();
    const kept = await inRail();
    expect(Math.round(kept.x)).toBe(Math.round(home.x));
    expect(Math.round(kept.y)).toBe(Math.round(home.y));
    await expect(bar.locator('.dock-grip')).toHaveCount(0);
    // It follows the selection: selecting another card shows that card, not the first.
    const name = (await preview.locator('.dock-name').textContent())!;
    const other = page.locator('[data-zone="hand"][data-item]').first();
    await other.click();
    await expect(page.getByRole('menu', { name: /^Actions for / })).toBeVisible();
    await page.mouse.move(5, 300);
    await expect(page.locator('.dock.pinned .dock-name')).not.toHaveText(name);
    await inRail();
    // Close: it goes, and does not come back on its own.
    await bar.getByTitle('Close').click();
    await expect(preview).toHaveCount(0);
    await page.waitForTimeout(700);
    await expect(preview).toHaveCount(0);
    await expect(page.getByRole('menu', { name: /^Actions for / })).toBeVisible();
  });

  test('the preview appears on hover, stays once the card is clicked, and another hover passes over it', async ({
    page,
  }) => {
    await startGame(page, LATE);
    const theirs = page.locator('[data-zone="opp-row"].bc-leader');
    const mine = page.locator('[data-zone="my-row"].bc-leader');
    const passing = page.locator('.dock:not(.pinned)');
    const kept = page.getByRole('dialog', { name: /^Card details: / });
    // Hover: a passing preview, hidden from assistive technology, with nothing to focus.
    await theirs.hover();
    await expect(passing).toBeVisible();
    await expect(passing).toHaveAttribute('aria-hidden', 'true');
    await expect(passing.locator('button')).toHaveCount(0);
    const name = (await passing.locator('.dock-name').textContent())!;
    // Click: the same preview stays, in the same place, as a dialog with a real close button.
    const at = (await passing.boundingBox())!;
    await theirs.click();
    await expect(kept).toBeVisible();
    await expect(kept.locator('.dock-name')).toHaveText(name);
    const now = (await kept.boundingBox())!;
    expect([Math.round(now.x), Math.round(now.y)]).toEqual([Math.round(at.x), Math.round(at.y)]);
    await expect(page.locator('.detail-scrim')).toHaveCount(0);
    // Hovering another card shows that card for as long as the pointer is on it...
    await mine.hover();
    await expect(passing.locator('.dock-name')).not.toHaveText(name);
    // ...and the kept card comes back when the pointer leaves.
    await page.mouse.move(8, 8);
    await expect(kept.locator('.dock-name')).toHaveText(name);
    // Escape with nothing else to step out of closes it.
    await page.keyboard.press('Escape');
    await expect(page.locator('.dock')).toHaveCount(0);
  });

  test('the rows arrangement has clean cards and a wide play spot', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await startGame(page, LATE);
    await expect(page.locator('.board.rows')).toBeVisible();
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    await expect(leader.locator('.face')).toHaveAttribute('data-art', 'image');
    await expect(leader.locator('.bp.pow')).toBeHidden();
    await expect(leader.locator('.tags .tg.act')).toBeVisible();
    const card = page.locator('[data-zone="hand"][data-glyph="play"]').first();
    const from = (await card.boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + 14);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width / 2 + 12, from.y - 30, { steps: 3 });
    const spot = (await page.locator('.dspot.play').boundingBox())!;
    expect(spot.width).toBeGreaterThan(from.width * 5);
    await page.keyboard.press('Escape');
    await page.mouse.up();
    // The release after Escape opens nothing.
    await expect(page.getByRole('dialog', { name: /^Card details: / })).toHaveCount(0);
  });

  test('while a scan is still loading the plates stay (the print is not there yet)', async ({
    page,
  }) => {
    // Images never answer: the faces stay in "loading".
    await page.route(/optcgapi\.com/, () => undefined);
    await page.goto('./play?scenario=late&seed=7&speed=step&opp=rookie&start=1');
    await expect(page.locator('#decision')).toBeVisible({ timeout: 15_000 });
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    await expect(leader.locator('.face')).toHaveAttribute('data-art', 'loading');
    await expect(leader.locator('.bp.pow')).toBeVisible();
    await expect(leader.locator('.tags')).toBeHidden();
  });

  test('drag a hand card onto your Character area: it is played', async ({ page }) => {
    await startGame(page, LATE);
    const card = page.locator('[data-zone="hand"][data-glyph="play"]').first();
    const name = (await card.getAttribute('data-card'))!;
    const before = await page.locator('[data-zone="my-chars"].bc').count();
    const from = (await card.boundingBox())!;
    const mine = (await page.locator('[data-zone="my-chars"].bc').first().boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + 14);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width / 2 + 12, from.y - 10, { steps: 3 });
    // Only the allowed spot lights, with its label; the card left a marker at home.
    await expect(page.locator('.dspot.play')).toHaveCount(1);
    await expect(page.locator('.dspot.play')).toContainText('rest');
    await expect(page.locator('.board')).toHaveAttribute('data-dragging', 'play');
    // The card in the hand is whole, not faded: the faint marker is the one left at home (review R1).
    const ghost = page.locator('.drag-ghost .bc-face');
    await expect(ghost).toHaveCount(1);
    expect(await ghost.evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
    expect(
      await card.locator('.bc-face').evaluate((e) => Number(getComputedStyle(e).opacity)),
    ).toBeLessThan(0.5);
    await page.mouse.move(mine.x + mine.width + 60, mine.y + 40, { steps: 8 });
    await expect(page.locator('.dspot.play.over')).toHaveCount(1);
    await page.mouse.up();
    await expect(page.locator('.dspot')).toHaveCount(0);
    await expect(page.locator(`[data-zone="my-chars"].bc[data-card="${name}"]`)).toHaveCount(1);
    expect(await page.locator('[data-zone="my-chars"].bc').count()).toBe(before + 1);
    // No detail view opened from the drag's release.
    await expect(page.getByRole('dialog', { name: /^Card details: / })).toHaveCount(0);
  });

  test('a drag dropped off a spot does nothing; Escape cancels', async ({ page }) => {
    await startGame(page, LATE);
    const card = page.locator('[data-zone="hand"][data-glyph="play"]').first();
    const hand = await page.locator('[data-zone="hand"].bc').count();
    const from = (await card.boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + 14);
    await page.mouse.down();
    await page.mouse.move(200, 150, { steps: 8 });
    await expect(page.locator('.board')).toHaveAttribute('data-nodrop', '1');
    await page.mouse.up();
    await expect(page.locator('.dspot')).toHaveCount(0);
    expect(await page.locator('[data-zone="hand"].bc').count()).toBe(hand);
    await page.mouse.move(from.x + from.width / 2, from.y + 14);
    await page.mouse.down();
    await page.mouse.move(from.x + 40, from.y - 60, { steps: 5 });
    await expect(page.locator('.dspot')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.locator('.dspot')).toHaveCount(0);
    await page.mouse.up();
    expect(await page.locator('[data-zone="hand"].bc').count()).toBe(hand);
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
  });

  test('drag an attacker onto a target: it stops at the confirm step', async ({ page }) => {
    await startGame(page, LATE);
    const from = await box(page, '[data-zone="my-row"].bc-leader');
    const to = await box(page, '[data-zone="opp-row"].bc-leader');
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width / 2 + 20, from.y - 20, { steps: 3 });
    await expect(page.locator('.dspot.attack').first()).toContainText('Attack');
    await expect(page.locator('.drag-aim path').last()).toHaveAttribute('d', /^M/);
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect(page.locator('#confirm-attack')).toBeVisible();
    // Nothing was committed by the drop: the battle has not started.
    await expect(page.locator('#decision')).toHaveAttribute('data-kind', 'main');
    await page.locator('#confirm-attack').click();
    await expect(page.locator('#confirm-attack')).toHaveCount(0);
  });

  test('drag an active DON!! onto a card: it is given', async ({ page }) => {
    await startGame(page, LATE);
    const leader = page.locator('[data-zone="my-row"].bc-leader');
    // The top DON!! of the fan is one DON!! (slice 5: one further down carries those on top too).
    const tok = (await page.locator('[data-zid="costArea"] .tok:not(.r)').last().boundingBox())!;
    const to = (await leader.boundingBox())!;
    await page.mouse.move(tok.x + tok.width / 2, tok.y + tok.height / 2);
    await page.mouse.down();
    await page.mouse.move(tok.x + 20, tok.y - 20, { steps: 3 });
    await expect(page.locator('.dspot.don').first()).toContainText('+1000');
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect(leader).toHaveAccessibleName(/6000 power, 1 DON!!/);
    await expect(leader.locator('.tags .tg.don')).toContainText('1');
  });

  test('the board draws the artwork chosen in the deck', async ({ page }) => {
    const rocks = (
      meta as {
        archetypes: { leaderId: string; lists: { main: { id: string; count: number }[] }[] }[];
      }
    ).archetypes.find((a) => a.leaderId === 'OP17-039')!;
    const main = rocks.lists[0]!.main.flatMap((e) => Array.from({ length: e.count }, () => e.id));
    await page.addInitScript(
      (deck) => localStorage.setItem('optcg.decks.v1', JSON.stringify([deck])),
      {
        id: 'saved:m11-art',
        name: 'Rocks, alt art',
        leader: 'OP17-039',
        main,
        format: 'standard',
        art: { 'OP17-039': 'OP17-039_p1' },
        updatedAt: '2026-11-28T00:00:00.000Z',
      },
    );
    await startGame(page, 'p1=saved:m11-art&p2=OP17-058&seed=7&speed=step');
    const img = page.locator('[data-zone="my-row"].bc-leader .face img');
    await expect(img).toHaveAttribute('src', /OP17-039_p1_/);
    // Keep the opening hand first: once dealt, it lies over the Leader and takes the click.
    await page.locator('#keep-btn').click({ timeout: 30_000 });
    await expect(page.locator('.spread.opening')).toHaveCount(0);
    // The kept preview shows the same printing.
    await page.locator('[data-zone="my-row"].bc-leader').click();
    await expect(page.locator('.dock.pinned .dock-art img')).toHaveAttribute('src', /OP17-039_p1_/);
    await page.keyboard.press('Escape');
    // The opponent's Leader, with no choice made, keeps its first artwork.
    await expect(page.locator('[data-zone="opp-row"].bc-leader .face img')).not.toHaveAttribute(
      'src',
      /_p1_/,
    );
  });

  test('axe: the board with art on and with art off', async ({ page }) => {
    await startGame(page, LATE);
    expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations).toEqual([]);
    await page.unroute(
      /https:\/\/(optcgapi\.com|limitlesstcg\.nyc3\.cdn\.digitaloceanspaces\.com|optcg-api\.arjunbansal-ai\.workers\.dev)\/.*/,
    );
    await page.route(/optcgapi\.com/, (r) => r.abort());
    await page.goto('./play?scenario=late&seed=7&speed=step&opp=rookie&start=1');
    await expect(page.locator('[data-zone="my-row"].bc-leader .face')).toHaveAttribute(
      'data-art',
      'text',
    );
    expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations).toEqual([]);
  });
});
