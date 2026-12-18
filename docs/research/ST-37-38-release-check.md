# ST-37, ST-38 and the 2026-12-15 promos: release check

Date: 2026-12-18. Plan `docs/superpowers/plans/2026-12-18-every-card.md`, Task 4 step 2.

Sources, read by hand (ADR 0007):
- ST-37: https://en.onepiece-cardgame.com/cardlist/?series=569037 ("STARTER DECK -The Desert Princess and the Pirates- [ST-37]")
- ST-38: https://en.onepiece-cardgame.com/cardlist/?series=569038 ("STARTER DECK -Baroque Works- [ST-38]")
- Promos P-110, P-135, P-155, P-157: https://en.onepiece-cardgame.com/cardlist/?series=569901 (promotion cards page)
- Promos P-152, P-153, P-154: the official list's search, https://en.onepiece-cardgame.com/cardlist/?freewords=P-152&series= (and P-153, P-154); listed under "Premium Card Collection - Flame-Flame Fruit Coliseum Edition"
- Limitless (fallback only): https://onepiece.limitlesstcg.com/cards/<ID>

Compared against `cards/data/sets/ST-37.json`, `ST-38.json`, `P.json` and `cards/overrides/<ID>.json`: name, cost, power, counter, attribute, types, effect, trigger, printed keywords. Formatting ignored.

## Differences

Result: no differences that change the data or a script.

- ST37-004 Tony Tony.Chopper: counter. The checker first read the data as `null`; the lead checked `cards/data/sets/ST-37.json`, which already has `counter: 1000` (from the Limitless page fetched 2026-12-15). No difference.
- ST37-013 Nefeltari Vivi & Karoo: power. Data `0`, official page shows `-` in the Power field (Limitless shows 0). Likely how the site renders a printed 0; no behavior change in `cards/effects/ST-37/ST37-013.ts` or in play.

Every other field of the other 32 ST cards and the 7 promos on the official list matches.

## Checked on Limitless only

P-040, P-108, P-116, P-118: not on the official English list on 2026-12-18 (absent from the promotion page `?series=569901`, and the list's search returns 0 results for each). Limitless matches the data for all four (no differences).
