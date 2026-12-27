# Playmat redesign: build plan

**Goal:** build `docs/superpowers/specs/2026-12-26-playmat-redesign-design.md`.
**How:** in one session, one commit per task, each building and passing its unit tests.

**Constraints:** rules only in `engine/`; no card art in git; the app builds at every commit; the
side-panel layout, tutorial, study and drills keep working; element ids in `primaryEnterId` stay.

**Review focus:** ten Characters' worth of DON!! on a phone; a rested full row; a long effect at 375 px;
turning the device in the middle of a question; a tap that lands as a button changes; friend play with
a hidden preview; hotseat's veil on the mat.

1. Engine: `noRefresh` on cards in a view. Test in `engine/test`.
2. Colors: black tokens, outlines, dots menu. `npm run check:contrast`.
3. `board/matLayout.ts`: `computeMat` for upright, phone, wide. `app/test/mat-layout.test.ts`: every zone
   inside the page and no overlap at 375×553, 393×659, 430×839, 744×1080, 834×1107, 1024×1431, 1133×691,
   1194×790, 1280×720, 1440×900, 1920×1080, 2560×1300; phone sideways is refused.
4. `mat/MatBoard.tsx`: piles, counts, Characters that make room, hands, tray.
5. `mat/barContent.ts` and `mat/MatBar.tsx`: every decision. `app/test/mat-bar.test.ts`.
6. Game shell: the board and bar in place of the old mat; no floating prompt; remove what is unused.
7. Arrow, hits, dragging.
8. Opening, ending, defaults, phone width of the pages that lead to a game.
9. Browser tests rewritten for the bar; WebKit; iPhone and iPad Simulator.
10. Review, baselines, docs, pull request.
