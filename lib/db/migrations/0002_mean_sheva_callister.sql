CREATE TABLE "bug_reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"digest" varchar(64),
	"error_id" varchar(64),
	"error_message" text,
	"pathname" varchar(500),
	"reference" varchar(120),
	"note" text,
	"source" varchar(30) DEFAULT 'error_page' NOT NULL,
	"user_agent" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "bug_reports_digest_idx" ON "bug_reports" USING btree ("digest");--> statement-breakpoint
CREATE INDEX "bug_reports_created_at_idx" ON "bug_reports" USING btree ("created_at");