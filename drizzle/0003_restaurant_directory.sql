CREATE EXTENSION IF NOT EXISTS pg_trgm;
--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS unaccent;
--> statement-breakpoint
CREATE TABLE "restaurant_directory" (
	"name" text NOT NULL,
	"city" text NOT NULL,
	"street" text,
	"search_name" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "restaurant" ALTER COLUMN "name" SET DATA TYPE varchar(120);--> statement-breakpoint
CREATE INDEX "restaurant_directory_name_idx" ON "restaurant_directory" USING gin ("search_name" gin_trgm_ops);
