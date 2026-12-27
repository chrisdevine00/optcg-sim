# Training on the playmat: plan

Spec: `docs/superpowers/specs/2026-12-27-training-on-the-mat-design.md`. Each step ends green.

1. `Game`: the `guide` prop; the mat for every guide; the side panel's tutorial slot removed to pay for it.
2. `app/src/guide/`: where the guide goes (`place.ts`, unit tested against `computeMat`), its panel, the card reader.
3. Tutorial, deck lines, drills and rules demos on the guide.
4. `app/src/lessons/`: the scene format on `LineRunner`, the scripted opponent, the scenes, `/learn/<lesson>/play`.
5. Progress: `scenes` in `progress.v1` with validation, merge, migration, pass rule, what is next.
6. Learn page and lesson page.
7. Tests: scenes on the engine, placement, card detail, migration, browser flows at phone, iPad (both ways) and desktop. Playmat specs unchanged.
8. Play every lesson; iOS Simulator; full checks; docs; PR.
