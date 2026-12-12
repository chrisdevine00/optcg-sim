import { expect, test } from '@playwright/test';

// visual-system.md §4: Inter and Barlow Condensed are self-hosted (DESIGN.md: the display voice is Barlow Condensed 800 italic), and every numeral is tabular.
test('self-hosted fonts load and numerals are tabular', async ({ page }) => {
  await page.goto('./');
  // The app renders after the store opens (M8 boot, up to 3 s): fonts load only once text uses them.
  await page.locator('h1').first().waitFor();
  const result = await page.evaluate(async () => {
    await document.fonts.ready;
    const probe = (text: string, family: string) => {
      const el = document.createElement('span');
      el.textContent = text;
      el.style.cssText = `font-family:${family};font-size:40px;position:absolute;white-space:pre;font-feature-settings:'tnum' 1`;
      document.body.append(el);
      const width = el.getBoundingClientRect().width;
      el.remove();
      return width;
    };
    const ui = getComputedStyle(document.documentElement).getPropertyValue('--font-ui');
    return {
      inter: document.fonts.check('16px "Inter Variable"'),
      italic: document.fonts.check('italic 800 32px "Barlow Condensed"'),
      ones: probe('1111111111', ui),
      eights: probe('8888888888', ui),
    };
  });
  expect(result.inter).toBe(true);
  expect(result.italic).toBe(true);
  expect(Math.abs(result.ones - result.eights)).toBeLessThan(0.5);
});
