import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_website_collection_products_gallery_media_type" AS ENUM('image', 'video');
  CREATE TYPE "public"."enum__website_v_version_collection_products_gallery_media_type" AS ENUM('image', 'video');
  ALTER TABLE "website_collection_products_gallery" ADD COLUMN "media_type" "enum_website_collection_products_gallery_media_type" DEFAULT 'image';
  ALTER TABLE "website_collection_products_gallery" ADD COLUMN "video_file_id" integer;
  ALTER TABLE "website_collection_products_gallery" ADD COLUMN "poster_id" integer;
  ALTER TABLE "_website_v_version_collection_products_gallery" ADD COLUMN "media_type" "enum__website_v_version_collection_products_gallery_media_type" DEFAULT 'image';
  ALTER TABLE "_website_v_version_collection_products_gallery" ADD COLUMN "video_file_id" integer;
  ALTER TABLE "_website_v_version_collection_products_gallery" ADD COLUMN "poster_id" integer;
  ALTER TABLE "website_collection_products_gallery" ADD CONSTRAINT "website_collection_products_gallery_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_collection_products_gallery" ADD CONSTRAINT "website_collection_products_gallery_video_file_id_f_5685b4c9_fk" FOREIGN KEY ("video_file_id") REFERENCES "public"."film_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v_version_collection_products_gallery" ADD CONSTRAINT "_website_v_version_collection_products_gallery_vide_e4c51118_fk" FOREIGN KEY ("video_file_id") REFERENCES "public"."film_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v_version_collection_products_gallery" ADD CONSTRAINT "_website_v_version_collection_products_gallery_post_3bef5eeb_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "website_collection_products_gallery_video_file_idx" ON "website_collection_products_gallery" USING btree ("video_file_id");
  CREATE INDEX "website_collection_products_gallery_poster_idx" ON "website_collection_products_gallery" USING btree ("poster_id");
  CREATE INDEX "_website_v_version_collection_products_gallery_video_fil_idx" ON "_website_v_version_collection_products_gallery" USING btree ("video_file_id");
  CREATE INDEX "_website_v_version_collection_products_gallery_poster_idx" ON "_website_v_version_collection_products_gallery" USING btree ("poster_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "website_collection_products_gallery" DROP CONSTRAINT "website_collection_products_gallery_poster_id_media_id_fk";

  ALTER TABLE "website_collection_products_gallery" DROP CONSTRAINT "website_collection_products_gallery_video_file_id_f_5685b4c9_fk";

  ALTER TABLE "_website_v_version_collection_products_gallery" DROP CONSTRAINT "_website_v_version_collection_products_gallery_vide_e4c51118_fk";

  ALTER TABLE "_website_v_version_collection_products_gallery" DROP CONSTRAINT "_website_v_version_collection_products_gallery_post_3bef5eeb_fk";

  DROP INDEX "website_collection_products_gallery_video_file_idx";
  DROP INDEX "website_collection_products_gallery_poster_idx";
  DROP INDEX "_website_v_version_collection_products_gallery_video_fil_idx";
  DROP INDEX "_website_v_version_collection_products_gallery_poster_idx";
  ALTER TABLE "website_collection_products_gallery" DROP COLUMN "media_type";
  ALTER TABLE "website_collection_products_gallery" DROP COLUMN "video_file_id";
  ALTER TABLE "website_collection_products_gallery" DROP COLUMN "poster_id";
  ALTER TABLE "_website_v_version_collection_products_gallery" DROP COLUMN "media_type";
  ALTER TABLE "_website_v_version_collection_products_gallery" DROP COLUMN "video_file_id";
  ALTER TABLE "_website_v_version_collection_products_gallery" DROP COLUMN "poster_id";
  DROP TYPE "public"."enum_website_collection_products_gallery_media_type";
  DROP TYPE "public"."enum__website_v_version_collection_products_gallery_media_type";`)
}
