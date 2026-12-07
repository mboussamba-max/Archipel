CREATE TYPE "public"."statut_tache" AS ENUM('a_faire', 'en_cours', 'fait');--> statement-breakpoint
CREATE TABLE "membres_projet" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entreprise_id" uuid NOT NULL,
	"nom" varchar(200) NOT NULL,
	"role" varchar(60) NOT NULL,
	"utilisateur_id" uuid
);
--> statement-breakpoint
CREATE TABLE "projets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entreprise_id" uuid NOT NULL,
	"modele" varchar(60) NOT NULL,
	"opportunite_id" uuid,
	"nom" varchar(200) NOT NULL,
	"chef_de_projet_id" uuid,
	"debut" date NOT NULL,
	"fin" date NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "taches_projet" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"projet_id" uuid NOT NULL,
	"cle" varchar(40) NOT NULL,
	"titre" text NOT NULL,
	"phase" varchar(60) NOT NULL,
	"poids" integer NOT NULL,
	"apres" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"debut" date NOT NULL,
	"echeance" date NOT NULL,
	"responsable_id" uuid,
	"statut" "statut_tache" DEFAULT 'a_faire' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "membres_projet" ADD CONSTRAINT "membres_projet_entreprise_id_entreprises_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."entreprises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "membres_projet" ADD CONSTRAINT "membres_projet_utilisateur_id_utilisateurs_id_fk" FOREIGN KEY ("utilisateur_id") REFERENCES "public"."utilisateurs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projets" ADD CONSTRAINT "projets_entreprise_id_entreprises_id_fk" FOREIGN KEY ("entreprise_id") REFERENCES "public"."entreprises"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projets" ADD CONSTRAINT "projets_opportunite_id_opportunites_id_fk" FOREIGN KEY ("opportunite_id") REFERENCES "public"."opportunites"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projets" ADD CONSTRAINT "projets_chef_de_projet_id_membres_projet_id_fk" FOREIGN KEY ("chef_de_projet_id") REFERENCES "public"."membres_projet"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "taches_projet" ADD CONSTRAINT "taches_projet_projet_id_projets_id_fk" FOREIGN KEY ("projet_id") REFERENCES "public"."projets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "taches_projet" ADD CONSTRAINT "taches_projet_responsable_id_membres_projet_id_fk" FOREIGN KEY ("responsable_id") REFERENCES "public"."membres_projet"("id") ON DELETE no action ON UPDATE no action;