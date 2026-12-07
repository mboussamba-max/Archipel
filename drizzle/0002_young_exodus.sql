CREATE TABLE "espaces" (
	"id" varchar(60) PRIMARY KEY NOT NULL,
	"donnees" jsonb NOT NULL,
	"maj_le" timestamp with time zone DEFAULT now() NOT NULL
);
