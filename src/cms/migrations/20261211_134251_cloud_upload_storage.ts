import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "media" ADD COLUMN "prefix" varchar DEFAULT 'media';
  ALTER TABLE "media" ADD COLUMN "_objectkey" varchar;
  ALTER TABLE "film_files" ADD COLUMN "prefix" varchar DEFAULT 'films';
  ALTER TABLE "film_files" ADD COLUMN "_objectkey" varchar;
  DO $private_cms$
  DECLARE cms_table text; api_role text;
  BEGIN
    FOREACH cms_table IN ARRAY ARRAY[
      '_website_v', '_website_v_version_announcement_messages', '_website_v_version_collection_products',
      '_website_v_version_collection_products_gallery', '_website_v_version_hero_slides', '_website_v_version_motion_films',
      'film_files', 'media', 'payload_kv',
      'payload_locked_documents', 'payload_locked_documents_rels', 'payload_migrations',
      'payload_preferences', 'payload_preferences_rels', 'users',
      'users_sessions', 'website', 'website_announcement_messages',
      'website_collection_products', 'website_collection_products_gallery', 'website_hero_slides',
      'website_motion_films'
    ] LOOP
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', cms_table);
      FOR api_role IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated') LOOP
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM %I', cms_table, api_role);
      END LOOP;
    END LOOP;
  END $private_cms$;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "media" DROP COLUMN "prefix";
  ALTER TABLE "media" DROP COLUMN "_objectkey";
  ALTER TABLE "film_files" DROP COLUMN "prefix";
  ALTER TABLE "film_files" DROP COLUMN "_objectkey";`)
}
