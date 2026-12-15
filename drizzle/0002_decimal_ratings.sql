-- Keep the relative value of existing five-star ratings. NULL stays unrated.
ALTER TABLE "restaurant" ALTER COLUMN "rating" TYPE numeric(3, 1)
  USING ("rating" * 2);
--> statement-breakpoint
ALTER TABLE "restaurant" ADD CONSTRAINT "restaurant_rating_range" CHECK ("rating" BETWEEN 0 AND 10);
