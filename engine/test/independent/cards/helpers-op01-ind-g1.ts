/**
 * Shared scenery for the OP-01 independent tests, group 1. Public API only (kit.ts, helpers.ts).
 * Stats are repeated where a test relies on them.
 */
export * from './helpers-op02-ind-g1.ts';

/** Scenery for group 1 that is not part of it. Stats repeated where a test relies on them. */
export const SG = {
  /** ST01-001 Luffy: Red Leader, 5000, 5 Life. Only an [Activate: Main]. */
  redLeader: 'ST01-001',
  /** ST03-001 Crocodile: Blue Leader, 5000, 5 Life. Only an [Activate: Main]. */
  blueLeader: 'ST03-001',
  /** ST02-001 Kid: Green Leader, 5000, 5 Life. Only an [Activate: Main]. */
  greenLeader: 'ST02-001',
  /** ST04-001 Kaido: Purple Leader, 5000, 5 Life. Only an [Activate: Main]. */
  purpleLeader: 'ST04-001',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000, {Happosui Army}. Vanilla. */
  red2: 'OP01-012',
  /** OP01-010 Komachiyo: Red, cost 1, 3000, Counter +1000. Vanilla. */
  red1: 'OP01-010',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000. Vanilla. */
  red3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. Vanilla. */
  red4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000. Vanilla. */
  red5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000. Vanilla. */
  red6: 'OP02-007',
  /** OP02-060 Mohji: Blue, cost 1, 3000, Counter +1000. Vanilla. */
  blue1: 'OP02-060',
  /** OP01-076 Blue, cost 2, 4000, Counter +1000. Vanilla. */
  blue2: 'OP01-076',
  /** ST03-002 Edward Weevil: Blue, cost 3, 5000, Counter +1000, {The Seven Warlords of the Sea}. Vanilla. */
  blue3: 'ST03-002',
  /** OP01-066 Blue, cost 4, 6000, Counter +1000. Vanilla. */
  blue4: 'OP01-066',
  /** OP01-065 Blue, cost 5, 7000, Counter +1000. Vanilla. */
  blue5: 'OP01-065',
  /** OP02-055 Blue, cost 6, 8000, Counter +1000, {The Seven Warlords of the Sea}. Vanilla. */
  blue6: 'OP02-055',
  /** OP01-043 Shinobu: Green, cost 3, 5000, Counter +1000, {Land of Wano}. Vanilla. */
  green3: 'OP01-043',
  /** OP01-036 Otsuru: Green, cost 1, 3000, Counter +1000, {Land of Wano}. Vanilla. */
  green1: 'OP01-036',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000, {FILM}. Vanilla. */
  purple1: 'ST05-007',
} as const;
