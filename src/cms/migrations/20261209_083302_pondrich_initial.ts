import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_website_identity_heading_font" AS ENUM('editorial', 'classic');
  CREATE TYPE "public"."enum_website_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__website_v_version_identity_heading_font" AS ENUM('editorial', 'classic');
  CREATE TYPE "public"."enum__website_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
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
  	"focal_y" numeric,
  	"sizes_small_url" varchar,
  	"sizes_small_width" numeric,
  	"sizes_small_height" numeric,
  	"sizes_small_mime_type" varchar,
  	"sizes_small_filesize" numeric,
  	"sizes_small_filename" varchar,
  	"sizes_medium_url" varchar,
  	"sizes_medium_width" numeric,
  	"sizes_medium_height" numeric,
  	"sizes_medium_mime_type" varchar,
  	"sizes_medium_filesize" numeric,
  	"sizes_medium_filename" varchar
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "website_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"subtitle" varchar,
  	"cta" varchar,
  	"href" varchar,
  	"image_id" integer,
  	"focal_x" numeric DEFAULT 70,
  	"focal_y" numeric DEFAULT 45,
  	"illustrative" boolean DEFAULT true
  );
  
  CREATE TABLE "website_announcement_messages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"message" varchar
  );
  
  CREATE TABLE "website_collection_products_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "website_collection_products" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"category" varchar,
  	"description" varchar,
  	"details" varchar,
  	"image_id" integer,
  	"illustrative" boolean DEFAULT true
  );
  
  CREATE TABLE "website_motion_films" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"caption" varchar,
  	"poster_id" integer,
  	"video" varchar,
  	"captions" varchar,
  	"external_link" varchar,
  	"illustrative" boolean DEFAULT true
  );
  
  CREATE TABLE "website" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"identity_brand" varchar,
  	"identity_tagline" varchar,
  	"identity_logo_id" integer,
  	"identity_instagram" varchar,
  	"identity_home_label" varchar,
  	"identity_collection_label" varchar,
  	"identity_visit_label" varchar,
  	"identity_motion_label" varchar,
  	"identity_whatsapp" varchar,
  	"identity_seo_title" varchar,
  	"identity_seo_description" varchar,
  	"identity_social_image_id" integer,
  	"identity_paper" varchar DEFAULT '#f6f3ee',
  	"identity_ink" varchar DEFAULT '#25211e',
  	"identity_accent" varchar DEFAULT '#937257',
  	"identity_heading_font" "enum_website_identity_heading_font" DEFAULT 'editorial',
  	"hero_visible" boolean DEFAULT true,
  	"hero_background" varchar DEFAULT '#2f2119',
  	"hero_foreground" varchar DEFAULT '#fcf8f1',
  	"announcement_visible" boolean DEFAULT true,
  	"announcement_background" varchar DEFAULT '#28231f',
  	"announcement_foreground" varchar DEFAULT '#f3eadf',
  	"collection_visible" boolean DEFAULT true,
  	"collection_background" varchar DEFAULT '#f6f3ee',
  	"collection_foreground" varchar DEFAULT '#25211e',
  	"collection_eyebrow" varchar,
  	"collection_heading" varchar,
  	"collection_description" varchar,
  	"collection_illustrative_note" varchar,
  	"showroom_visible" boolean DEFAULT true,
  	"showroom_background" varchar DEFAULT '#e7ded3',
  	"showroom_foreground" varchar DEFAULT '#30251e',
  	"showroom_eyebrow" varchar,
  	"showroom_heading" varchar,
  	"showroom_description" varchar,
  	"showroom_image_id" integer,
  	"showroom_illustrative" boolean DEFAULT true,
  	"showroom_locality" varchar,
  	"showroom_address" varchar,
  	"showroom_map_placeholder" varchar,
  	"showroom_direction_label" varchar,
  	"showroom_directions" varchar,
  	"showroom_map_embed" varchar,
  	"motion_visible" boolean DEFAULT true,
  	"motion_background" varchar DEFAULT '#f6f3ee',
  	"motion_foreground" varchar DEFAULT '#25211e',
  	"motion_eyebrow" varchar,
  	"motion_heading" varchar,
  	"motion_description" varchar,
  	"motion_instagram_label" varchar,
  	"footer_visible" boolean DEFAULT true,
  	"footer_background" varchar DEFAULT '#cebdac',
  	"footer_foreground" varchar DEFAULT '#29201a',
  	"footer_artwork_id" integer,
  	"footer_caption" varchar,
  	"footer_contact" varchar,
  	"footer_copyright" varchar,
  	"_status" "enum_website_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_website_v_version_hero_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"subtitle" varchar,
  	"cta" varchar,
  	"href" varchar,
  	"image_id" integer,
  	"focal_x" numeric DEFAULT 70,
  	"focal_y" numeric DEFAULT 45,
  	"illustrative" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_website_v_version_announcement_messages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"message" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_website_v_version_collection_products_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_website_v_version_collection_products" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"category" varchar,
  	"description" varchar,
  	"details" varchar,
  	"image_id" integer,
  	"illustrative" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_website_v_version_motion_films" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"caption" varchar,
  	"poster_id" integer,
  	"video" varchar,
  	"captions" varchar,
  	"external_link" varchar,
  	"illustrative" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_website_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_identity_brand" varchar,
  	"version_identity_tagline" varchar,
  	"version_identity_logo_id" integer,
  	"version_identity_instagram" varchar,
  	"version_identity_home_label" varchar,
  	"version_identity_collection_label" varchar,
  	"version_identity_visit_label" varchar,
  	"version_identity_motion_label" varchar,
  	"version_identity_whatsapp" varchar,
  	"version_identity_seo_title" varchar,
  	"version_identity_seo_description" varchar,
  	"version_identity_social_image_id" integer,
  	"version_identity_paper" varchar DEFAULT '#f6f3ee',
  	"version_identity_ink" varchar DEFAULT '#25211e',
  	"version_identity_accent" varchar DEFAULT '#937257',
  	"version_identity_heading_font" "enum__website_v_version_identity_heading_font" DEFAULT 'editorial',
  	"version_hero_visible" boolean DEFAULT true,
  	"version_hero_background" varchar DEFAULT '#2f2119',
  	"version_hero_foreground" varchar DEFAULT '#fcf8f1',
  	"version_announcement_visible" boolean DEFAULT true,
  	"version_announcement_background" varchar DEFAULT '#28231f',
  	"version_announcement_foreground" varchar DEFAULT '#f3eadf',
  	"version_collection_visible" boolean DEFAULT true,
  	"version_collection_background" varchar DEFAULT '#f6f3ee',
  	"version_collection_foreground" varchar DEFAULT '#25211e',
  	"version_collection_eyebrow" varchar,
  	"version_collection_heading" varchar,
  	"version_collection_description" varchar,
  	"version_collection_illustrative_note" varchar,
  	"version_showroom_visible" boolean DEFAULT true,
  	"version_showroom_background" varchar DEFAULT '#e7ded3',
  	"version_showroom_foreground" varchar DEFAULT '#30251e',
  	"version_showroom_eyebrow" varchar,
  	"version_showroom_heading" varchar,
  	"version_showroom_description" varchar,
  	"version_showroom_image_id" integer,
  	"version_showroom_illustrative" boolean DEFAULT true,
  	"version_showroom_locality" varchar,
  	"version_showroom_address" varchar,
  	"version_showroom_map_placeholder" varchar,
  	"version_showroom_direction_label" varchar,
  	"version_showroom_directions" varchar,
  	"version_showroom_map_embed" varchar,
  	"version_motion_visible" boolean DEFAULT true,
  	"version_motion_background" varchar DEFAULT '#f6f3ee',
  	"version_motion_foreground" varchar DEFAULT '#25211e',
  	"version_motion_eyebrow" varchar,
  	"version_motion_heading" varchar,
  	"version_motion_description" varchar,
  	"version_motion_instagram_label" varchar,
  	"version_footer_visible" boolean DEFAULT true,
  	"version_footer_background" varchar DEFAULT '#cebdac',
  	"version_footer_foreground" varchar DEFAULT '#29201a',
  	"version_footer_artwork_id" integer,
  	"version_footer_caption" varchar,
  	"version_footer_contact" varchar,
  	"version_footer_copyright" varchar,
  	"version__status" "enum__website_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_hero_slides" ADD CONSTRAINT "website_hero_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_hero_slides" ADD CONSTRAINT "website_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_announcement_messages" ADD CONSTRAINT "website_announcement_messages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_collection_products_gallery" ADD CONSTRAINT "website_collection_products_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_collection_products_gallery" ADD CONSTRAINT "website_collection_products_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website_collection_products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_collection_products" ADD CONSTRAINT "website_collection_products_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_collection_products" ADD CONSTRAINT "website_collection_products_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_motion_films" ADD CONSTRAINT "website_motion_films_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website_motion_films" ADD CONSTRAINT "website_motion_films_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website" ADD CONSTRAINT "website_identity_logo_id_media_id_fk" FOREIGN KEY ("identity_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website" ADD CONSTRAINT "website_identity_social_image_id_media_id_fk" FOREIGN KEY ("identity_social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website" ADD CONSTRAINT "website_showroom_image_id_media_id_fk" FOREIGN KEY ("showroom_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "website" ADD CONSTRAINT "website_footer_artwork_id_media_id_fk" FOREIGN KEY ("footer_artwork_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v_version_hero_slides" ADD CONSTRAINT "_website_v_version_hero_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v_version_hero_slides" ADD CONSTRAINT "_website_v_version_hero_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_website_v_version_announcement_messages" ADD CONSTRAINT "_website_v_version_announcement_messages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_website_v_version_collection_products_gallery" ADD CONSTRAINT "_website_v_version_collection_products_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_v_version_collection_products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_website_v_version_collection_products_gallery" ADD CONSTRAINT "_website_v_version_collection_products_gallery_imag_cfa06381_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v_version_collection_products" ADD CONSTRAINT "_website_v_version_collection_products_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v_version_collection_products" ADD CONSTRAINT "_website_v_version_collection_products_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_website_v_version_motion_films" ADD CONSTRAINT "_website_v_version_motion_films_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v_version_motion_films" ADD CONSTRAINT "_website_v_version_motion_films_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_website_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_website_v" ADD CONSTRAINT "_website_v_version_identity_logo_id_media_id_fk" FOREIGN KEY ("version_identity_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v" ADD CONSTRAINT "_website_v_version_identity_social_image_id_media_id_fk" FOREIGN KEY ("version_identity_social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v" ADD CONSTRAINT "_website_v_version_showroom_image_id_media_id_fk" FOREIGN KEY ("version_showroom_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_website_v" ADD CONSTRAINT "_website_v_version_footer_artwork_id_media_id_fk" FOREIGN KEY ("version_footer_artwork_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_small_sizes_small_filename_idx" ON "media" USING btree ("sizes_small_filename");
  CREATE INDEX "media_sizes_medium_sizes_medium_filename_idx" ON "media" USING btree ("sizes_medium_filename");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "website_hero_slides_order_idx" ON "website_hero_slides" USING btree ("_order");
  CREATE INDEX "website_hero_slides_parent_id_idx" ON "website_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "website_hero_slides_image_idx" ON "website_hero_slides" USING btree ("image_id");
  CREATE INDEX "website_announcement_messages_order_idx" ON "website_announcement_messages" USING btree ("_order");
  CREATE INDEX "website_announcement_messages_parent_id_idx" ON "website_announcement_messages" USING btree ("_parent_id");
  CREATE INDEX "website_collection_products_gallery_order_idx" ON "website_collection_products_gallery" USING btree ("_order");
  CREATE INDEX "website_collection_products_gallery_parent_id_idx" ON "website_collection_products_gallery" USING btree ("_parent_id");
  CREATE INDEX "website_collection_products_gallery_image_idx" ON "website_collection_products_gallery" USING btree ("image_id");
  CREATE INDEX "website_collection_products_order_idx" ON "website_collection_products" USING btree ("_order");
  CREATE INDEX "website_collection_products_parent_id_idx" ON "website_collection_products" USING btree ("_parent_id");
  CREATE INDEX "website_collection_products_image_idx" ON "website_collection_products" USING btree ("image_id");
  CREATE INDEX "website_motion_films_order_idx" ON "website_motion_films" USING btree ("_order");
  CREATE INDEX "website_motion_films_parent_id_idx" ON "website_motion_films" USING btree ("_parent_id");
  CREATE INDEX "website_motion_films_poster_idx" ON "website_motion_films" USING btree ("poster_id");
  CREATE INDEX "website_identity_identity_logo_idx" ON "website" USING btree ("identity_logo_id");
  CREATE INDEX "website_identity_identity_social_image_idx" ON "website" USING btree ("identity_social_image_id");
  CREATE INDEX "website_showroom_showroom_image_idx" ON "website" USING btree ("showroom_image_id");
  CREATE INDEX "website_footer_footer_artwork_idx" ON "website" USING btree ("footer_artwork_id");
  CREATE INDEX "website__status_idx" ON "website" USING btree ("_status");
  CREATE INDEX "_website_v_version_hero_slides_order_idx" ON "_website_v_version_hero_slides" USING btree ("_order");
  CREATE INDEX "_website_v_version_hero_slides_parent_id_idx" ON "_website_v_version_hero_slides" USING btree ("_parent_id");
  CREATE INDEX "_website_v_version_hero_slides_image_idx" ON "_website_v_version_hero_slides" USING btree ("image_id");
  CREATE INDEX "_website_v_version_announcement_messages_order_idx" ON "_website_v_version_announcement_messages" USING btree ("_order");
  CREATE INDEX "_website_v_version_announcement_messages_parent_id_idx" ON "_website_v_version_announcement_messages" USING btree ("_parent_id");
  CREATE INDEX "_website_v_version_collection_products_gallery_order_idx" ON "_website_v_version_collection_products_gallery" USING btree ("_order");
  CREATE INDEX "_website_v_version_collection_products_gallery_parent_id_idx" ON "_website_v_version_collection_products_gallery" USING btree ("_parent_id");
  CREATE INDEX "_website_v_version_collection_products_gallery_image_idx" ON "_website_v_version_collection_products_gallery" USING btree ("image_id");
  CREATE INDEX "_website_v_version_collection_products_order_idx" ON "_website_v_version_collection_products" USING btree ("_order");
  CREATE INDEX "_website_v_version_collection_products_parent_id_idx" ON "_website_v_version_collection_products" USING btree ("_parent_id");
  CREATE INDEX "_website_v_version_collection_products_image_idx" ON "_website_v_version_collection_products" USING btree ("image_id");
  CREATE INDEX "_website_v_version_motion_films_order_idx" ON "_website_v_version_motion_films" USING btree ("_order");
  CREATE INDEX "_website_v_version_motion_films_parent_id_idx" ON "_website_v_version_motion_films" USING btree ("_parent_id");
  CREATE INDEX "_website_v_version_motion_films_poster_idx" ON "_website_v_version_motion_films" USING btree ("poster_id");
  CREATE INDEX "_website_v_version_identity_version_identity_logo_idx" ON "_website_v" USING btree ("version_identity_logo_id");
  CREATE INDEX "_website_v_version_identity_version_identity_social_imag_idx" ON "_website_v" USING btree ("version_identity_social_image_id");
  CREATE INDEX "_website_v_version_showroom_version_showroom_image_idx" ON "_website_v" USING btree ("version_showroom_image_id");
  CREATE INDEX "_website_v_version_footer_version_footer_artwork_idx" ON "_website_v" USING btree ("version_footer_artwork_id");
  CREATE INDEX "_website_v_version_version__status_idx" ON "_website_v" USING btree ("version__status");
  CREATE INDEX "_website_v_created_at_idx" ON "_website_v" USING btree ("created_at");
  CREATE INDEX "_website_v_updated_at_idx" ON "_website_v" USING btree ("updated_at");
  CREATE INDEX "_website_v_latest_idx" ON "_website_v" USING btree ("latest");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "website_hero_slides" CASCADE;
  DROP TABLE "website_announcement_messages" CASCADE;
  DROP TABLE "website_collection_products_gallery" CASCADE;
  DROP TABLE "website_collection_products" CASCADE;
  DROP TABLE "website_motion_films" CASCADE;
  DROP TABLE "website" CASCADE;
  DROP TABLE "_website_v_version_hero_slides" CASCADE;
  DROP TABLE "_website_v_version_announcement_messages" CASCADE;
  DROP TABLE "_website_v_version_collection_products_gallery" CASCADE;
  DROP TABLE "_website_v_version_collection_products" CASCADE;
  DROP TABLE "_website_v_version_motion_films" CASCADE;
  DROP TABLE "_website_v" CASCADE;
  DROP TYPE "public"."enum_website_identity_heading_font";
  DROP TYPE "public"."enum_website_status";
  DROP TYPE "public"."enum__website_v_version_identity_heading_font";
  DROP TYPE "public"."enum__website_v_version_status";`)
}
