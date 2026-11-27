ALTER TABLE "kenalan" ADD COLUMN "gender" text;--> statement-breakpoint
ALTER TABLE "kenalan" ADD COLUMN "pesanan" text;--> statement-breakpoint
ALTER TABLE "kenalan" ALTER COLUMN "nama" DROP NOT NULL;
--> statement-breakpoint
UPDATE "kenalan" SET "gender" = 'cewe' WHERE "gender" IS NULL;
