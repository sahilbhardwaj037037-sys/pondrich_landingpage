import * as migration_20261209_083302_pondrich_initial from './20261209_083302_pondrich_initial';

export const migrations = [
  {
    up: migration_20261209_083302_pondrich_initial.up,
    down: migration_20261209_083302_pondrich_initial.down,
    name: '20261209_083302_pondrich_initial'
  },
];
