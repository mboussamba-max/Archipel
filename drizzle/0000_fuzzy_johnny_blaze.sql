CREATE TYPE "public"."ile" AS ENUM('boussole', 'recif', 'cartographe');--> statement-breakpoint
CREATE TYPE "public"."phare" AS ENUM('cartographie', 'securise', 'optimise', 'pilote');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('dirigeant', 'referent', 'consultant');--> statement-breakpoint
CREATE TYPE "public"."statut_action" AS ENUM('a_faire', 'en_cours', 'fait');--> statement-breakpoint
CREATE TABLE "actions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"diagnostic_id" uuid NOT NULL,
	"titre" text NOT NULL,
	"ile" "ile" NOT NULL,
	"phare" "phare" NOT NULL,
	"gain" integer NOT NULL,
	"statut" "statut_action" DEFAULT 'a_faire' NOT NULL,
	"responsable_id" uuid,
	"echeance" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "diagnostics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entreprise_id" uuid NOT NULL,
	"version_grille" varchar(10) NOT NULL,
	"reponses" jsonb NOT NULL,
	"indice_global" integer NOT NULL,
	"score_boussole" integer NOT NULL,
	"score_recif" integer NOT NULL,
	"score_cartographe" integer NOT NULL,
	"realise_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "entreprises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nom" varchar(200) NOT NULL,
	"secteur" varchar(100),
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journal_audit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entreprise_id" uuid,
	"acteur" varchar(254) NOT NULL,
	"evenement" varchar(100) NOT NULL,
	"details" jsonb,
	"horodatage" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "opportunites" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entreprise_id" uuid NOT NULL,
	"titre" text NOT NULL,
	"resume" text NOT NULL,
	"comparaison" jsonb NOT NULL,
	"statut" varchar(30) DEFAULT 'proposee' NOT NULL,
	"detectee_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "utilisateurs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entreprise_id" uuid,
	"email" varchar(254) NOT NULL,
	"nom" varchar(200),
	"role" "role" DEFAULT 'dirigeant' NOT NULL,
	CONSTRAINT "utilisateurs_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "actions" ADD CONSTRAINT "actions_diagnostic_id_diagnostics_id_fk" FOREIGN KEY ("diagnostic_id") REFERENCES "public"."diagnostics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "actions" ADD CONSTRAINT "actions_responsable_id_utilisateurs_id_fk" FOREIGN KEY ("responsable_id") REFERENCES "public"."utilisateurs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diagnostics" ADD CONSTRAINT "diagnostics_entreprise_id_entreprises_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."entreprises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_audit" ADD CONSTRAINT "journal_audit_entreprise_id_entreprises_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."entreprises"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunites" ADD CONSTRAINT "opportunites_entreprise_id_entreprises_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."entreprises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "utilisateurs" ADD CONSTRAINT "utilisateurs_entreprise_id_entreprises_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."entreprises"("id") ON DELETE cascade ON UPDATE no action;