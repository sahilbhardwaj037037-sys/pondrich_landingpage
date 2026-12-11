import * as migration_20261209_083302_pondrich_initial from './20261209_083302_pondrich_initial';
import * as migration_20261209_093612_social_ordering_and_films from './20261209_093612_social_ordering_and_films';
import * as migration_20261209_125735_product_media_gallery from './20261209_125735_product_media_gallery';
import * as migration_20261211_134251_cloud_upload_storage from './20261211_134251_cloud_upload_storage';

export const migrations = [
  {
    up: migration_20261209_083302_pondrich_initial.up,
    down: migration_20261209_083302_pondrich_initial.down,
    name: '20261209_083302_pondrich_initial',
  },
  {
    up: migration_20261209_093612_social_ordering_and_films.up,
    down: migration_20261209_093612_social_ordering_and_films.down,
    name: '20261209_093612_social_ordering_and_films',
  },
  {
    up: migration_20261209_125735_product_media_gallery.up,
    down: migration_20261209_125735_product_media_gallery.down,
    name: '20261209_125735_product_media_gallery',
  },
  {
    up: migration_20261211_134251_cloud_upload_storage.up,
    down: migration_20261211_134251_cloud_upload_storage.down,
    name: '20261211_134251_cloud_upload_storage'
  },
];
