CREATE TABLE "visit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"restaurantId" uuid NOT NULL,
	"visitedOn" date,
	"rating" numeric(3, 1),
	"comment" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "visit_rating_range" CHECK ("visit"."rating" BETWEEN 0 AND 10),
	CONSTRAINT "visit_content" CHECK ("visit"."rating" IS NOT NULL OR coalesce(trim("visit"."comment"), '') <> '')
);
--> statement-breakpoint
ALTER TABLE "visit" ADD CONSTRAINT "visit_restaurantId_restaurant_id_fk" FOREIGN KEY ("restaurantId") REFERENCES "public"."restaurant"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "visit_restaurant_idx" ON "visit" USING btree ("restaurantId","visitedOn");
--> statement-breakpoint
-- Retain ratings written by the previous deployment during rollout.
-- An undated legacy visit uses the restaurant UUID for idempotent updates.
CREATE FUNCTION import_restaurant_rating() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.rating IS NOT DISTINCT FROM OLD.rating THEN
    RETURN NEW;
  END IF;
  -- Once a visit has been edited or added in the new UI, a legacy form
  -- cannot replace its history with a single score.
  IF TG_OP = 'UPDATE' AND EXISTS (
    SELECT 1 FROM visit WHERE "restaurantId" = NEW.id
      AND (id <> NEW.id OR "visitedOn" IS NOT NULL OR comment IS NOT NULL)
  ) THEN
    UPDATE restaurant SET rating = OLD.rating WHERE id = NEW.id;
    RETURN NEW;
  END IF;
  IF NEW.rating IS NULL THEN
    DELETE FROM visit WHERE id = NEW.id AND "restaurantId" = NEW.id AND "visitedOn" IS NULL;
  ELSE
    INSERT INTO visit (id, "restaurantId", rating) VALUES (NEW.id, NEW.id, NEW.rating)
    ON CONFLICT (id) DO UPDATE SET rating = EXCLUDED.rating;
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER import_restaurant_rating AFTER INSERT OR UPDATE OF rating ON restaurant
FOR EACH ROW WHEN (pg_trigger_depth() = 0) EXECUTE FUNCTION import_restaurant_rating();
--> statement-breakpoint
INSERT INTO visit (id, "restaurantId", rating)
SELECT id, id, rating FROM restaurant WHERE rating IS NOT NULL;
--> statement-breakpoint
-- Serialize writes for one restaurant before reading the other visits.
CREATE FUNCTION refresh_restaurant_rating() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  target uuid := coalesce(NEW."restaurantId", OLD."restaurantId");
BEGIN
  PERFORM 1 FROM restaurant WHERE id = target FOR NO KEY UPDATE;
  UPDATE restaurant SET rating = (
    SELECT round(avg(rating), 1) FROM visit WHERE "restaurantId" = target
  ) WHERE id = target;
  RETURN NULL;
END $$;
--> statement-breakpoint
CREATE TRIGGER refresh_restaurant_rating AFTER INSERT OR UPDATE OR DELETE ON visit
FOR EACH ROW WHEN (pg_trigger_depth() = 0) EXECUTE FUNCTION refresh_restaurant_rating();
