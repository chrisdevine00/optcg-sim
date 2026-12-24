# Printings of one card whose optcgapi pictures are identical (scan of 2026-12-23)

How: file size of all 3,425 optcgapi images of cards with two or more (HEAD requests), then the same 4 KB from the middle of each file that shared a size. The two confirmed cases were also compared whole. 76 groups were identical: 2 are fixed (OP18-031#2, OP09-078_p1), 44 are listed first below because a label implies its own picture, and 30 are reprints, foils, Dash Pack or unlabelled printings, where the same picture is plausible.

The candidate column lists Limitless scans of the same product, by name only: **nobody has looked at them**. "Other printings" are the card's remaining printings in that product, which may already own one of the candidates. Not every row is an error: a gold, foil or "Full Art" version can share a scan, and in some pairs either label could be the wrong one.

To fix one: look at the scan, then add an `artworks` entry to `cards/overrides/<ID>.json` and run `npm run cards:update -- --printings` with the 2026-11-28 cache.

## A label implies its own picture (44)

| Card | Identical printings | Limitless scans of the product (not looked at) | Other printings of the product |
| --- | --- | --- | --- |
| EB02-061 Monkey.D.Luffy | EB02-061_r1 (Reprint, PRB-02) = EB02-061_r1#2 (SP, PRB-02) | PRB-02 EB02-061_p3_EN.webp | none |
| EB05-014 Shirahoshi | EB05-014 (no label, EB-05) = EB05-014#2 (Super Rare Alternate Art, EB-05) | EB-05 EB05-014_p1_EN.webp, EB-05 EB05-014_p2_EN.webp | EB05-014_p2 (Manga, EB-05) |
| EB05-018 Rebecca | EB05-018 (no label, EB-05) = EB05-018#2 (Alternate Art, EB-05) | EB-05 EB05-018_p1_EN.webp | none |
| EB05-028 Boa Hancock | EB05-028 (no label, EB-05) = EB05-028#2 (Alternate Art, EB-05) | EB-05 EB05-028_p1_EN.webp | none |
| EB05-034 Sugar | EB05-034 (no label, EB-05) = EB05-034#2 (Super Rare Alternate Art, EB-05) | EB-05 EB05-034_p1_EN.webp | none |
| EB05-037 Black Maria | EB05-037 (no label, EB-05) = EB05-037#2 (Alternate Art, EB-05) | EB-05 EB05-037_p1_EN.webp | none |
| EB05-043 Perona | EB05-043 (no label, EB-05) = EB05-043#2 (Alternate Art, EB-05) | EB-05 EB05-043_p1_EN.webp | none |
| EB05-055 Nami | EB05-055 (no label, EB-05) = EB05-055#2 (Kentaro Yabuki, EB-05) | EB-05 EB05-055_p1_EN.webp, EB-05 EB05-055_p2_EN.webp, EB-05 EB05-055_p3_EN.webp | EB05-055_p1 (Super Rare Alternate Art, EB-05), EB05-055_p3 (Kentaro Yabuki · Gold Stamped, EB-05) |
| EB05-057 Nojiko | EB05-057 (no label, EB-05) = EB05-057#2 (Alternate Art, EB-05) | EB-05 EB05-057_p1_EN.webp | none |
| EB05-061 Nami | EB05-061 (no label, EB-05) = EB05-061#2 (Alternate Art, EB-05) | EB-05 EB05-061_p1_EN.webp | none |
| OP01-033 Izo | OP01-033_p5 (Alternate Art, PRB-01) = OP01-033_p5#2 (Full Art, PRB-01) | PRB-01 OP01-033_p4_EN.webp, PRB-01 OP01-033_p5_EN.webp, PRB-01 OP01-033_p6_EN.webp | OP01-033_p3 (Jolly Roger Foil, PRB-01), OP01-033_r1 (-, PRB-01) |
| OP01-041 Kouzuki Momonosuke | OP01-041_p5 (Alternate Art, PRB-01) = OP01-041_p5#2 (Full Art, PRB-01) | PRB-01 OP01-041_p4_EN.webp, PRB-01 OP01-041_p5_EN.webp, PRB-01 OP01-041_p6_EN.webp | OP01-041_p7 (Jolly Roger Foil, PRB-01), OP01-041_r1 (-, PRB-01) |
| OP01-101 Sasaki | OP01-101#2 (CS 2023 Event Pack Finalist Ver., P) = OP01-101_pr1 (CS 2023 Event Pack, P) | P OP01-101_p2_EN.webp, P OP01-101_p1_EN.webp | OP01-101_pr2 (Event Pack Vol. 2, P) |
| OP04-032 Baby 5 | OP04-032_p3 (Jolly Roger Foil, PRB-01) = OP04-032_p3#2 (Full Art, PRB-01) | PRB-01 OP04-032_p1_EN.webp, PRB-01 OP04-032_p2_EN.webp | OP04-032_r1 (Reprint, PRB-01) |
| OP05-073 Miss Doublefinger(Zala) | OP05-073_p2 (Full Art, PRB-01) = OP05-073_p2#2 (Jolly Roger Foil, PRB-01) | PRB-01 OP05-073_p1_EN.webp, PRB-01 OP05-073_p2_EN.webp | OP05-073_r1 (Reprint, PRB-01) |
| OP05-091 Rebecca | OP05-091_p1 (Alternate Art, OP-05) = OP05-091_p1#2 (SP, PRB-02) | OP-05 OP05-091_p1_EN.webp, PRB-02 OP05-091_p4_EN.webp | OP05-091 (-, OP-05), OP05-091_r1 (Reprint, PRB-02) |
| OP08-023 Carrot | OP08-023_p1 (Parallel, OP-08) = OP08-023_p1#2 (SP, PRB-02) | OP-08 OP08-023_p1_EN.webp, PRB-02 OP08-023_p2_EN.webp | OP08-023 (-, OP-08), OP08-023_r1 (Reprint, PRB-02) |
| OP10-119 Trafalgar Law | OP10-119_p1 (Parallel, OP-10) = OP10-119_p1#2 (SP, PRB-02) | OP-10 OP10-119_p1_EN.webp, OP-10 OP10-119_p2_EN.webp, PRB-02 OP10-119_p3_EN.webp | OP10-119 (-, OP-10), OP10-119_p2 (Manga, OP-10), OP10-119_r1 (Reprint, PRB-02) |
| OP13-012 Nefeltari Vivi | OP13-012 (no label, OP-13) = OP13-012#2 (SP, OP-18) | OP-18 OP13-012_p2_EN.webp | none |
| OP13-084 St. Shepherd Ju Peter | OP13-084 (no label, OP-13) = OP13-084#2 (Parallel, OP-13) | OP-13 OP13-084_p1_EN.webp, OP-13 OP13-084_p2_EN.webp | OP13-084_p1 (Alternate Art, OP-13) |
| OP13-100 Jewelry Bonney | OP13-100 (no label, OP-13) = OP13-100#2 (Heroine Leader, EB-05) | EB-05 OP13-100_p2_EN.webp, OP-13 OP13-100_p1_EN.webp | OP13-100_p1 (Alternate Art, OP-13) |
| OP13-113 Lilith | OP13-113 (no label, OP-13) = OP13-113#2 (SP, OP-18) | OP-13 OP13-113_p1_EN.webp, OP-18 OP13-113_p2_EN.webp | OP13-113_p1 (Alternate Art, OP-13) |
| OP16-011 Vista | OP16-011 (no label, OP-16) = OP16-011#2 (TR, OP-16) | OP-16 OP16-011_p1_EN.webp | none |
| OP16-108 Shiryu | OP16-108 (Full Art, OP-16) = OP16-108#2 (no label, OP-16) | OP-16 OP16-108_p1_EN.webp | none |
| OP17-006 Kingdew | OP17-006 (no label, OP-17) = OP17-006#2 (Pandaman Art, OP-17) | OP-17 OP17-006_p1_EN.webp | none |
| OP17-025 Building Snake | OP17-025 (no label, OP-17) = OP17-025#2 (Pandaman Art, OP-17) | OP-17 OP17-025_p1_EN.webp | none |
| OP17-040 Edward.Newgate | OP17-040 (no label, OP-17) = OP17-040#2 (TR, OP-17) = OP17-040#3 (SP, OP-18) | OP-17 OP17-040_p1_EN.webp, OP-18 OP17-040_p2_EN.webp | none |
| OP17-045 Kyo | OP17-045 (no label, OP-17) = OP17-045#2 (Pandaman Art, OP-17) | OP-17 OP17-045_p1_EN.webp | none |
| OP17-062 Kaido | OP17-062 (no label, OP-17) = OP17-062#2 (Super Alternate Art, OP-17) | OP-17 OP17-062_p1_EN.webp, OP-17 OP17-062_p2_EN.webp, OP-17 OP17-062_p3_EN.webp | OP17-062_p1 (Alternate Art, OP-17), OP17-062_p2 (Manga, OP-17) |
| OP17-070 Scratchmen Apoo | OP17-070 (no label, OP-17) = OP17-070#2 (Pandaman Art, OP-17) | OP-17 OP17-070_p1_EN.webp | none |
| OP17-088 Hajrudin | OP17-088 (no label, OP-17) = OP17-088#2 (Pandaman Art, OP-17) | OP-17 OP17-088_p1_EN.webp | none |
| OP17-107 Charlotte Daifuku | OP17-107 (no label, OP-17) = OP17-107#2 (Pandaman Art, OP-17) | OP-17 OP17-107_p1_EN.webp | none |
| OP17-119 Loki | OP17-119_p1 (Alternate Art, OP-17) = OP17-119_p1#2 (Alternate Art, OP-18) = OP17-119_p1#3 (Alternate Art · Gold, OP-18) | OP-17 OP17-119_p1_EN.webp, OP-18 OP17-119_p2_EN.webp, OP-18 OP17-119_p3_EN.webp | OP17-119 (-, OP-17) |
| OP18-049 Mr.2.Bon.Kurei(Bentham) | OP18-049 (no label, OP-18) = OP18-049#2 (TR, OP-18) | OP-18 OP18-049_p1_EN.webp | none |
| OP18-065 Saint Gunko | OP18-065 (no label, OP-18) = OP18-065#2 (Holy Knights of God Super-Alt Art, OP-18) | OP-18 OP18-065_p1_EN.webp, OP-18 OP18-065_p2_EN.webp | OP18-065_p1 (Alternate Art, OP-18) |
| OP18-084 Saint Gunko | OP18-084 (no label, OP-18) = OP18-084#2 (SP, OP-18) | OP-18 OP18-084_p1_EN.webp, OP-18 OP18-084_p2_EN.webp | OP18-084_p1 (Alternate Art, OP-18) |
| OP18-093 Sleeptids | OP18-093 (no label, OP-18) = OP18-093#2 (no label, OP-18) = OP18-093#3 (These Things Are a Vision of the World..., OP-18) | OP-18 OP18-093_p1_EN.webp, OP-18 OP18-093_p2_EN.webp | none |
| OP18-119 Saint Shamrock | OP18-119_p1 (Alternate Art, OP-18) = OP18-119_p1#2 (Alternate Art · Gold, OP-18) | OP-18 OP18-119_p1_EN.webp, OP-18 OP18-119_p2_EN.webp | OP18-119 (-, OP-18) |
| P-041 Monkey.D.Luffy | P-041_pr5 (Online Regional 2024 Vol. 2 · Finalist, P) = P-041_pr7 (Offline Regional 2024 Vol. 2 · Finalist, P) | P P-041_p2_EN.webp, P P-041_p4_EN.webp, P P-041_p1_EN.webp, P P-041_p3_EN.webp | P-041 (Offline Regional 2024 Vol. 2 · Participant, P), P-041_pr1 (CS 2024 Participation, P), P-041_pr2 (BANDAI CARD GAMES Fest 23-24 World Tour, P), P-041_pr3 (Offline Regional 2024 Vol. 2 · Winner, P), P-041_pr4 (Online Regional 2024 Vol. 2 · Winner, P), P-041_pr6 (Online Regional 2024 Vol. 2 · Participant, P), P-041_pr8 (1st Anniversary Tournament, P), P-041_pr9 (-, P) |
| P-063 Jinbe | P-063_p1 (Pirate Foil, PRB-02) = P-063_p1#2 (Alternate Art, PRB-02) | PRB-02 P-063_p2_EN.webp, PRB-02 P-063_p3_EN.webp, PRB-02 P-063_p4_EN.webp | P-063_r1 (Reprint, PRB-02) |
| ST02-004 Capone"Gang"Bege | ST02-004_p4 (Alternate Art, PRB-01) = ST02-004_p4#2 (Full Art, PRB-01) | PRB-01 ST02-004_p1_EN.webp, PRB-01 ST02-004_p2_EN.webp, PRB-01 ST02-004_p3_EN.webp | ST02-004_p2 (Jolly Roger Foil, PRB-01), ST02-004_r1 (-, PRB-01) |
| ST24-004 Law & Bepo | ST24-004 (no label, ST-24) = ST24-004#2 (SP, OP-18) | OP-18 ST24-004_p1_EN.webp | none |
| ST29-001 Monkey.D.Luffy | ST29-001 (no label, ST-29) = ST29-001#2 (Parallel, ST-29) | ST-29 ST29-001_p1_EN.webp | none |
| ST34-004 Charlotte Linlin | ST34-004 (no label, ST-34) = ST34-004#2 (SP, OP-18) | OP-18 ST34-004_p1_EN.webp | none |

## The same picture is plausible (30)

| Card | Identical printings | Limitless scans of the product (not looked at) | Other printings of the product |
| --- | --- | --- | --- |
| EB01-018 Mountain God | EB01-018_r1 (Pirate Foil, PRB-02) = EB01-018_r1#2 (Reprint, PRB-02) | PRB-02 EB01-018_p1_EN.webp | none |
| OP02-008 Jozu | OP02-008 (no label, OP-02) = OP02-008#2 (no label, ST-15) | none | none |
| OP02-018 Marco | OP02-018 (no label, OP-02) = OP02-018#2 (no label, ST-15) | OP-02 OP02-018_p1_EN.webp | OP02-018_p1 (Alternate Art, OP-02) |
| OP02-019 Rakuyo | OP02-019 (no label, OP-02) = OP02-019#2 (no label, ST-15) | none | none |
| OP03-003 Izo | OP03-003 (no label, OP-03) = OP03-003#2 (no label, ST-15) | none | none |
| OP03-006 Speed Jil | OP03-006 (no label, OP-03) = OP03-006#2 (no label, ST-15) | none | none |
| OP03-007 Namule | OP03-007 (no label, OP-03) = OP03-007#2 (no label, ST-15) | none | none |
| OP03-010 Fossa | OP03-010 (no label, OP-03) = OP03-010#2 (no label, ST-15) | none | none |
| OP04-089 Bartolomeo | OP04-089#2 (no label, PRB-01) = OP04-089_r1 (Reprint, PRB-01) | PRB-01 OP04-089_p1_EN.webp, PRB-01 OP04-089_p2_EN.webp, PRB-01 OP04-089_p3_EN.webp | OP04-089_p2 (Jolly Roger Foil, PRB-01), OP04-089_p3 (Full Art, PRB-01), OP04-089_p4 (Alternate Art, PRB-01) |
| OP05-114 El Thor | OP05-114_p2 (Jolly Roger Foil, PRB-01) = OP05-114_p2#2 (no label, PRB-01) | PRB-01 OP05-114_p1_EN.webp, PRB-01 OP05-114_p2_EN.webp | OP05-114_p3 (Textured Foil, PRB-01) |
| OP06-063 Vinsmoke Sora | OP06-063_r1 (Pirate Foil, PRB-02) = OP06-063_r1#2 (Reprint, PRB-02) | PRB-02 OP06-063_p1_EN.webp | none |
| OP07-014 Moda | OP07-014_r1 (Pirate Foil, PRB-02) = OP07-014_r1#2 (Reprint, PRB-02) | PRB-02 OP07-014_p1_EN.webp | none |
| OP09-014 Limejuice | OP09-014#2 (Reprint, PRB-02) = OP09-014_r1 (Reprint, ST-23) | PRB-02 OP09-014_p1_EN.webp, PRB-02 OP09-014_p2_EN.webp | OP09-014_p2 (Alternate Art, PRB-02), OP09-014_r2 (Pirate Foil, PRB-02) |
| OP09-057 Cross Guild | OP09-057_r1 (Reprint, PRB-02) = OP09-057_r1#2 (Reprint, ST-25) | PRB-02 OP09-057_p1_EN.webp | OP09-057_r2 (Manga, PRB-02) |
| OP10-018 Ten-Layer Igloo | OP10-018 (no label, OP-10) = OP10-018#2 (Pirate Foil, PRB-02) | PRB-02 OP10-018_p1_EN.webp | OP10-018_r1 (Reprint, PRB-02) |
| OP14-074 Monet | OP14-074 (no label, OP-14) = OP14-074#2 (Dash Pack, OP-14) | none | none |
| OP14-080 Gecko Moria | OP14-080 (no label, OP-14) = OP14-080#2 (no label, OP-14) | OP-14 OP14-080_p1_EN.webp | none |
| OP15-014 Bartolomeo | OP15-014 (no label, OP-15) = OP15-014#2 (Dash Pack, OP-15) | none | none |
| OP15-023 Arlong | OP15-023 (no label, OP-15) = OP15-023#2 (Dash Pack, OP-15) | none | none |
| OP15-042 Kyros | OP15-042 (no label, OP-15) = OP15-042#2 (Dash Pack, OP-15) | none | none |
| OP15-076 Lightning Beast Kiten | OP15-076 (no label, OP-15) = OP15-076#2 (Dash Pack, OP-15) | none | none |
| OP15-108 Nami | OP15-108 (no label, OP-15) = OP15-108#2 (Dash Pack, OP-15) | none | none |
| P-073 Sabo | P-073_r1 (Pirate Foil, PRB-02) = P-073_r1#2 (Reprint, PRB-02) | PRB-02 P-073_p1_EN.webp, PRB-02 P-073_p2_EN.webp | none |
| P-074 Portgas.D.Ace | P-074_r1 (Pirate Foil, PRB-02) = P-074_r1#2 (Reprint, PRB-02) | PRB-02 P-074_p1_EN.webp, PRB-02 P-074_p2_EN.webp | none |
| P-075 Monkey.D.Luffy | P-075_r1 (Pirate Foil, PRB-02) = P-075_r1#2 (Reprint, PRB-02) | PRB-02 P-075_p1_EN.webp, PRB-02 P-075_p2_EN.webp | none |
| ST14-010 Brook | ST14-010 (no label, ST-14) = ST14-010#2 (Reprint, ST-26) | none | none |
| ST17-005 Marshall.D.Teach | ST17-005_p1 (Pirate Foil, PRB-02) = ST17-005_p1#2 (no label, PRB-02) | PRB-02 ST17-005_p1_EN.webp | none |
| ST25-001 Alvida | ST25-001 (no label, ST-25) = ST25-001#2 (no label, ST-25) | none | none |
| ST25-003 Crocodile & Mihawk | ST25-003 (no label, ST-25) = ST25-003#2 (no label, ST-25) | none | none |
| ST25-004 Buggy | ST25-004 (no label, ST-25) = ST25-004#2 (no label, ST-25) | none | none |
