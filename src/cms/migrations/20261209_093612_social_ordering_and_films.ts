import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_website_motion_films_source_type" AS ENUM('upload', 'instagram', 'direct');
  CREATE TYPE "public"."enum__website_v_version_motion_films_source_type" AS ENUM('upload', 'instagram', 'direct');
  CREATE TABLE "film_files" (
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "url" varchar,
    "thumbnail_u_r_l" varchar,
    "filename" varchar,
    "mime_type" varchar,
    "filesize" numeric,
    "width" numeric,
    "height" numeric,
    "focal_x" numeric,
    "focal_y" numeric
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "film_files_id" integer;
  ALTER TABLE "website_collection_products" ADD COLUMN "product_id" varchar;
  ALTER TABLE "website_collection_products" ADD COLUMN "product_url" varchar;
  ALTER TABLE "website_collection_products" ADD COLUMN "show_whats_app" boolean DEFAULT true;
  ALTER TABLE "website_collection_products" ADD COLUMN "show_instagram" boolean DEFAULT true;
  ALTER TABLE "website_motion_films" ADD COLUMN "source_type" "enum_website_motion_films_source_type";
  ALTER TABLE "website_motion_films" ADD COLUMN "video_file_id" integer;
  ALTER TABLE "website_motion_films" ADD COLUMN "instagram_url" varchar;
  ALTER TABLE "website" ADD COLUMN "identity_show_whats_app_orders" boolean DEFAULT true;
  ALTER TABLE "website" ADD COLUMN "identity_show_instagram_orders" boolean DEFAULT true;
  ALTER TABLE "website" ADD COLUMN "identity_whats_app_template" varchar DEFAULT 'Hi Pondrich! I''m interested in this product:

Product: {productName}
Product ID: {productId}
Product Link: {productUrl}

Could you please share its price, available sizes and ordering details?

Thank you!';
  ALTER TABLE "website" ADD COLUMN "identity_instagram_template" varchar DEFAULT 'Hi Pondrich! I''m interested in this product:

Product: {productName}
Product ID: {productId}
Product Link: {productUrl}

Could you please share its price, available sizes and ordering details?

Thank you!';
  ALTER TABLE "_website_v_version_collection_products" ADD COLUMN "product_id" varchar;
  ALTER TABLE "_website_v_version_collection_products" ADD COLUMN "product_url" varchar;
  ALTER TABLE "_website_v_version_collection_products" ADD COLUMN "show_whats_app" boolean DEFAULT true;
  ALTER TABLE "_website_v_version_collection_products" ADD COLUMN "show_instagram" boolean DEFAULT true;
  ALTER TABLE "_website_v_version_motion_films" ADD COLUMN "source_type" "enum__website_v_version_motion_films_source_type";
  ALTER TABLE "_website_v_version_motion_films" ADD COLUMN "video_file_id" integer;
  ALTER TABLE "_website_v_version_motion_films" ADD COLUMN "instagram_url" varchar;
  ALTER TABLE "_website_v" ADD COLUMN "version_identity_show_whats_app_orders" boolean DEFAULT true;
  ALTER TABLE "_website_v" ADD COLUMN "version_identity_show_instagram_orders" boolean DEFAULT true;
  ALTER TABLE "_website_v" ADD COLUMN "version_identity_whats_app_template" varchar DEFAULT 'Hi Pondrich! I''m interested in this product:

Product: {productName}
Product ID: {productId}
Product Link: {productUrl}

Could you please share its price, available sizes and ordering details?

Thank you!';
  ALTER TABLE "_website_v" ADD COLUMN "version_identity_instagram_template" varchar DEFAULT 'Hi Pondrich! I''m interested in this product:

Product: {productName}
Product ID: {productId}
Product Link: {productUrl}

Could you please share its price, available sizes and ordering details?

Thank you!';
  CREATE INDEX "film_files_updated_at_idx" ON "film_files" USING btree ("updated_at");
  CREATE INDEX "film_files_created_at_idx" ON "film_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "film_files_filename_idx" ON "film_files" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_film_files_fk" FOREIGN KEY ("film_files_id") REFERENCES "public"."film_files"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_motion_films" ADD CONSTRAINT "website_motion_films_video_file_id_film_files_id_fk" FOREIGN KEY ("video_file_id") REFERENCES "public"."film_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v_version_motion_films" ADD CONSTRAINT "_website_v_version_motion_films_video_file_id_film_files_id_fk" FOREIGN KEY ("video_file_id") REFERENCES "public"."film_files"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_film_files_id_idx" ON "payload_locked_documents_rels" USING btree ("film_files_id");
  CREATE INDEX "website_motion_films_video_file_idx" ON "website_motion_films" USING btree ("video_file_id");
  CREATE INDEX "_website_v_version_motion_films_video_file_idx" ON "_website_v_version_motion_films" USING btree ("video_file_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_film_files_fk";

  ALTER TABLE "website_motion_films" DROP CONSTRAINT "website_motion_films_video_file_id_film_files_id_fk";

  ALTER TABLE "_website_v_version_motion_films" DROP CONSTRAINT "_website_v_version_motion_films_video_file_id_film_files_id_fk";
  DROP TABLE "film_files";

  DROP INDEX "payload_locked_documents_rels_film_files_id_idx";
  DROP INDEX "website_motion_films_video_file_idx";
  DROP INDEX "_website_v_version_motion_films_video_file_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "film_files_id";
  ALTER TABLE "website_collection_products" DROP COLUMN "product_id";
  ALTER TABLE "website_collection_products" DROP COLUMN "product_url";
  ALTER TABLE "website_collection_products" DROP COLUMN "show_whats_app";
  ALTER TABLE "website_collection_products" DROP COLUMN "show_instagram";
  ALTER TABLE "website_motion_films" DROP COLUMN "source_type";
  ALTER TABLE "website_motion_films" DROP COLUMN "video_file_id";
  ALTER TABLE "website_motion_films" DROP COLUMN "instagram_url";
  ALTER TABLE "website" DROP COLUMN "identity_show_whats_app_orders";
  ALTER TABLE "website" DROP COLUMN "identity_show_instagram_orders";
  ALTER TABLE "website" DROP COLUMN "identity_whats_app_template";
  ALTER TABLE "website" DROP COLUMN "identity_instagram_template";
  ALTER TABLE "_website_v_version_collection_products" DROP COLUMN "product_id";
  ALTER TABLE "_website_v_version_collection_products" DROP COLUMN "product_url";
  ALTER TABLE "_website_v_version_collection_products" DROP COLUMN "show_whats_app";
  ALTER TABLE "_website_v_version_collection_products" DROP COLUMN "show_instagram";
  ALTER TABLE "_website_v_version_motion_films" DROP COLUMN "source_type";
  ALTER TABLE "_website_v_version_motion_films" DROP COLUMN "video_file_id";
  ALTER TABLE "_website_v_version_motion_films" DROP COLUMN "instagram_url";
  ALTER TABLE "_website_v" DROP COLUMN "version_identity_show_whats_app_orders";
  ALTER TABLE "_website_v" DROP COLUMN "version_identity_show_instagram_orders";
  ALTER TABLE "_website_v" DROP COLUMN "version_identity_whats_app_template";
  ALTER TABLE "_website_v" DROP COLUMN "version_identity_instagram_template";
  DROP TYPE "public"."enum_website_motion_films_source_type";
  DROP TYPE "public"."enum__website_v_version_motion_films_source_type";`)
}
