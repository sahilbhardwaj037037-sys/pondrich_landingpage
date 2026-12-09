import * as migration_20261209_083302_pondrich_initial from './20261209_083302_pondrich_initial';
import * as migration_20261209_093612_social_ordering_and_films from './20261209_093612_social_ordering_and_films';

export const migrations = [
  {
    up: migration_20261209_083302_pondrich_initial.up,
    down: migration_20261209_083302_pondrich_initial.down,
    name: '20261209_083302_pondrich_initial',
  },
  {
    up: migration_20261209_093612_social_ordering_and_films.up,
    down: migration_20261209_093612_social_ordering_and_films.down,
    name: '20261209_093612_social_ordering_and_films'
  },
];
