import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_buses_category" AS ENUM('big-bus', 'medium-bus');
  CREATE TYPE "public"."enum_buses_layout_preset" AS ENUM('big-60-2-3', 'big-45-2-2', 'medium-29-2-2');
  CREATE TYPE "public"."enum_facilities_category" AS ENUM('comfort', 'entertainment', 'safety');
  CREATE TYPE "public"."enum_facilities_icon_name" AS ENUM('armchair', 'tv', 'wind', 'coffee', 'briefcase', 'door-open', 'flame', 'shield-alert');
  CREATE TYPE "public"."enum_clients_sector" AS ENUM('corporate', 'education', 'institution');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TABLE "buses_amenities" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "buses" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"category" "enum_buses_category" DEFAULT 'big-bus' NOT NULL,
  	"seat_count" numeric NOT NULL,
  	"seat_config_label" varchar NOT NULL,
  	"layout_preset" "enum_buses_layout_preset" DEFAULT 'big-45-2-2' NOT NULL,
  	"default_seat_id" varchar DEFAULT '3A',
  	"sort_order" numeric DEFAULT 1,
  	"badge" varchar,
  	"tagline" varchar NOT NULL,
  	"legroom_cm" numeric DEFAULT 82,
  	"recline_degree" numeric DEFAULT 135,
  	"ideal_for" varchar,
  	"exterior_image_id" integer,
  	"exterior_image_url" varchar DEFAULT '/images/hero-bus-dawn.jpg',
  	"pov_front_image_id" integer,
  	"pov_middle_image_id" integer,
  	"pov_rear_image_id" integer,
  	"pov_front_fallback_url" varchar,
  	"pov_fallback_image_url" varchar DEFAULT '/images/pov-45-middle.jpg',
  	"pov_rear_fallback_url" varchar,
  	"whatsapp_intro" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "services" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"tag" varchar,
  	"sort_order" numeric DEFAULT 1,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "facilities" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"category" "enum_facilities_category" DEFAULT 'comfort',
  	"icon_name" "enum_facilities_icon_name" DEFAULT 'armchair',
  	"sort_order" numeric DEFAULT 1,
  	"photo_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "clients" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"sector" "enum_clients_sector" DEFAULT 'corporate',
  	"featured" boolean DEFAULT true,
  	"sort_order" numeric DEFAULT 1,
  	"logo_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"caption" varchar,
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
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_pov_url" varchar,
  	"sizes_pov_width" numeric,
  	"sizes_pov_height" numeric,
  	"sizes_pov_mime_type" varchar,
  	"sizes_pov_filesize" numeric,
  	"sizes_pov_filename" varchar
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"full_name" varchar,
  	"role" "enum_users_role" DEFAULT 'admin' NOT NULL,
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
  	"buses_id" integer,
  	"services_id" integer,
  	"facilities_id" integer,
  	"clients_id" integer,
  	"media_id" integer,
  	"users_id" integer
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
  
  CREATE TABLE "site_settings_commitments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_locations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"address" varchar NOT NULL,
  	"phones" varchar NOT NULL,
  	"fax" varchar,
  	"maps_url" varchar
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"whatsapp_number" varchar DEFAULT '6281116006645' NOT NULL,
  	"whatsapp_display" varchar DEFAULT 'Fast Response • Senin–Minggu 08:00–21:00 WIB',
  	"primary_phone" varchar DEFAULT '+62-21-6006645',
  	"email" varchar DEFAULT 'marketing@fajartransport.com',
  	"default_whatsapp_message" varchar DEFAULT 'Halo Fajar Transport, saya ingin menanyakan ketersediaan armada dan penawaran sewa bus pariwisata.',
  	"company_legal_name" varchar DEFAULT 'PT. FajarCemerlang BinaKharisma',
  	"founded_year" numeric DEFAULT 1990,
  	"hero_badge" varchar DEFAULT 'SEJAK 1990 • 35+ TAHUN SAHABAT PERJALANAN ANDA',
  	"hero_headline" varchar DEFAULT 'Sewa Bus Pariwisata Terpercaya Sejak 1990.',
  	"hero_subheadline" varchar DEFAULT 'Cek denah kursi Big Bus 60 & 45 Seat hingga Medium Bus 29 Seat, rasakan POV penumpang secara langsung, lalu konsultasi cepat via WhatsApp.',
  	"hero_image_id" integer,
  	"about_summary" varchar DEFAULT 'Direncanakan sejak 1987 dan resmi berdiri pada Oktober 1990 oleh Bapak Freddy Halim sebagai Fajar Tour dengan 10 karyawan, kini PT. FajarCemerlang BinaKharisma (Fajar Transport) berkembang bersama sekitar 100 tenaga profesional dan pengemudi berpengalaman melayani rombongan perusahaan, sekolah, dan wisata keluarga di seluruh Indonesia.',
  	"vision" varchar DEFAULT 'Menjadi penyedia pilihan utama untuk pelayanan dan solusi transportasi pariwisata bagi setiap pelanggan kami.',
  	"mission" varchar DEFAULT 'Membangun kerja sama yang harmonis antara pelanggan, karyawan, dan manajemen untuk tercapainya kepuasan bersama melalui sarana transportasi yang aman, nyaman, berkualitas, dan terjangkau.',
  	"motto" varchar DEFAULT 'Sekali dikenal, tetap dikenang...',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "buses_amenities" ADD CONSTRAINT "buses_amenities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."buses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "buses" ADD CONSTRAINT "buses_exterior_image_id_media_id_fk" FOREIGN KEY ("exterior_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "buses" ADD CONSTRAINT "buses_pov_front_image_id_media_id_fk" FOREIGN KEY ("pov_front_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "buses" ADD CONSTRAINT "buses_pov_middle_image_id_media_id_fk" FOREIGN KEY ("pov_middle_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "buses" ADD CONSTRAINT "buses_pov_rear_image_id_media_id_fk" FOREIGN KEY ("pov_rear_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "facilities" ADD CONSTRAINT "facilities_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "clients" ADD CONSTRAINT "clients_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_buses_fk" FOREIGN KEY ("buses_id") REFERENCES "public"."buses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_facilities_fk" FOREIGN KEY ("facilities_id") REFERENCES "public"."facilities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_clients_fk" FOREIGN KEY ("clients_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_commitments" ADD CONSTRAINT "site_settings_commitments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_locations" ADD CONSTRAINT "site_settings_locations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "buses_amenities_order_idx" ON "buses_amenities" USING btree ("_order");
  CREATE INDEX "buses_amenities_parent_id_idx" ON "buses_amenities" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "buses_slug_idx" ON "buses" USING btree ("slug");
  CREATE INDEX "buses_exterior_image_idx" ON "buses" USING btree ("exterior_image_id");
  CREATE INDEX "buses_pov_front_image_idx" ON "buses" USING btree ("pov_front_image_id");
  CREATE INDEX "buses_pov_middle_image_idx" ON "buses" USING btree ("pov_middle_image_id");
  CREATE INDEX "buses_pov_rear_image_idx" ON "buses" USING btree ("pov_rear_image_id");
  CREATE INDEX "buses_updated_at_idx" ON "buses" USING btree ("updated_at");
  CREATE INDEX "buses_created_at_idx" ON "buses" USING btree ("created_at");
  CREATE INDEX "services_updated_at_idx" ON "services" USING btree ("updated_at");
  CREATE INDEX "services_created_at_idx" ON "services" USING btree ("created_at");
  CREATE INDEX "facilities_photo_idx" ON "facilities" USING btree ("photo_id");
  CREATE INDEX "facilities_updated_at_idx" ON "facilities" USING btree ("updated_at");
  CREATE INDEX "facilities_created_at_idx" ON "facilities" USING btree ("created_at");
  CREATE INDEX "clients_logo_idx" ON "clients" USING btree ("logo_id");
  CREATE INDEX "clients_updated_at_idx" ON "clients" USING btree ("updated_at");
  CREATE INDEX "clients_created_at_idx" ON "clients" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_pov_sizes_pov_filename_idx" ON "media" USING btree ("sizes_pov_filename");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_buses_id_idx" ON "payload_locked_documents_rels" USING btree ("buses_id");
  CREATE INDEX "payload_locked_documents_rels_services_id_idx" ON "payload_locked_documents_rels" USING btree ("services_id");
  CREATE INDEX "payload_locked_documents_rels_facilities_id_idx" ON "payload_locked_documents_rels" USING btree ("facilities_id");
  CREATE INDEX "payload_locked_documents_rels_clients_id_idx" ON "payload_locked_documents_rels" USING btree ("clients_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings_commitments_order_idx" ON "site_settings_commitments" USING btree ("_order");
  CREATE INDEX "site_settings_commitments_parent_id_idx" ON "site_settings_commitments" USING btree ("_parent_id");
  CREATE INDEX "site_settings_locations_order_idx" ON "site_settings_locations" USING btree ("_order");
  CREATE INDEX "site_settings_locations_parent_id_idx" ON "site_settings_locations" USING btree ("_parent_id");
  CREATE INDEX "site_settings_hero_image_idx" ON "site_settings" USING btree ("hero_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "buses_amenities" CASCADE;
  DROP TABLE "buses" CASCADE;
  DROP TABLE "services" CASCADE;
  DROP TABLE "facilities" CASCADE;
  DROP TABLE "clients" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings_commitments" CASCADE;
  DROP TABLE "site_settings_locations" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TYPE "public"."enum_buses_category";
  DROP TYPE "public"."enum_buses_layout_preset";
  DROP TYPE "public"."enum_facilities_category";
  DROP TYPE "public"."enum_facilities_icon_name";
  DROP TYPE "public"."enum_clients_sector";
  DROP TYPE "public"."enum_users_role";`)
}
