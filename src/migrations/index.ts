import * as migration_20261231_091707_initial from './20261231_091707_initial.ts';

export const migrations = [
  {
    up: migration_20261231_091707_initial.up,
    down: migration_20261231_091707_initial.down,
    name: '20261231_091707_initial'
  },
];
