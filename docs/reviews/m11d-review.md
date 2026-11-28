# M11 Track D review: the interface revision

**Date:** 2026-11-28. **Reviewer:** an independent agent, read-only, given the diff of `app/` against `origin/main` and the spec (`board.md` revision 4, `card-face-study.md` §6, DECISIONS). Nothing was run by the reviewer.
**Verdict: FAIL** (one severity 3). One fix round followed; every finding is dispositioned below.

| # | Sev | Finding | Disposition |
|---|---|---|---|
| R1 | 3 | The dragged hand card was drawn at 18% opacity with a dashed outline: the ghost was cloned after the source was marked `data-drag="src"`, so the "marker left at home" rule matched it too. | Fixed: the clone drops `data-drag`. Test: the ghost's opacity is 1 and the home marker is faint (`m11-board.spec.ts`, play drag). |
| R2 | 2 | Drag listeners were bound once to `boardRef.current`; a board that mounts late or remounts (window resized across the supported size) lost drag until reload. | Fixed: the board element is held in state and is the effect's dependency. |
| R3 | 2 | In the detail view, a click on the scan left focus on the page; Escape and Tab then did nothing, and Tab could leave the dialog. | Fixed: the dialog is focusable and takes focus on a press inside it; Escape is also handled at the window while it is open; the Tab wrap handles "focus not on an item". Test: keyboard path. |
| R4 | 2 | Escape from the action menu closed the view but left the card selected. | Fixed. Test: nothing stays `.selected`. |
| R5 | 2 | "Clean" applied while a scan was still loading, so base cost and power were unreadable until it arrived. | Fixed: clean only once the image has loaded; plates stay for loading and for the text fallback. Test: a never-answering image host. |
| R6 | 2 | With the detail view open the decision panel and rail header could still be pressed (the scrim covered only the board), against `aria-modal`. | Fixed: the scrim covers the window (only the board is darkened), so a press anywhere outside closes the view and nothing else. Test. |
| R7 | 2 | Drop-spot hit margins overlapped between adjacent targets and the first one won. | Fixed: the spot under the pointer wins; otherwise the nearest centre within 8 px. |
| R8 | 1–2 | A second drag could start while the first was settling and be killed by its cleanup; a drop could run after unmount or on a state that had moved on. | Fixed: no drag starts while one settles; an unmounted board drops nothing; a drag is cancelled when the decision changes or the hand is hidden (also closes the hotseat suspicion: a reveal ending mid-drag). |
| R9 | 1 | A gained keyword was not shown when the card's own text merely mentioned it. | Fixed: "printed" means the card's keyword list or a keyword line of its text. |
| R10 | 1 | Dead code in the new spec; gaps: the faded ghost, the keyboard path, rows with clean cards, chosen artwork beyond the board. | Fixed: tests added for each; the dead lines removed. Not added: drag in hotseat and in the tutorial (the drag reads the same filtered legal actions as the click path, and `ctl.act` refuses anything else; noted in BACKLOG). |
| S1 | – | Rows arrangement: the only play spot was one slot wide. | Fixed: the span of the five slots. Test. |
| S2 | – | Forced colours: tags had no edge. | Fixed: a `forced-colors` rule gives tags, drop labels and the detail tiles a border. |
| S3 | – | The release after an Escape-cancelled drag could open the detail view. | Fixed: that release's click is swallowed. Test. |
| S4 | – | Tutorial: `onStray` is not called for a drag attempt on an unlit card. | No change: a drag cannot start there (no legal source), and the press-and-release still reaches the click path, which calls it. |
| S5 | – | The rail width is chosen for the rows card size. | No change: the rail is revision 2's by design; the tests pin it. |
