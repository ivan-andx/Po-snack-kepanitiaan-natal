CREATE TABLE "kenalan" (
	"id" serial PRIMARY KEY,
	"nama" text NOT NULL,
	"jomblo" boolean,
	"mau_dikenalin" boolean,
	"created_at" timestamp DEFAULT now() NOT NULL
);
