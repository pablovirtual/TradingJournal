CREATE TABLE "broker_integrations" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"broker_name" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"api_key" text,
	"api_secret" text,
	"access_token" text,
	"refresh_token" text,
	"token_expiry" timestamp,
	"account_id" text,
	"account_name" text,
	"sync_enabled" boolean DEFAULT false NOT NULL,
	"last_sync_date" timestamp,
	"settings" json,
	"metadata" json,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "imported_trades" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"broker_integration_id" integer NOT NULL,
	"external_id" text NOT NULL,
	"symbol" text NOT NULL,
	"direction" text NOT NULL,
	"entry_price" numeric NOT NULL,
	"exit_price" numeric,
	"quantity" numeric NOT NULL,
	"execution_date" timestamp NOT NULL,
	"closed_date" timestamp,
	"profit_loss" numeric,
	"commissions" numeric,
	"fees" numeric,
	"raw_data" json,
	"processed" boolean DEFAULT false NOT NULL,
	"trade_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "trades" ADD COLUMN "emotional_intensity" integer;--> statement-breakpoint
ALTER TABLE "trades" ADD COLUMN "stress_level" integer;--> statement-breakpoint
ALTER TABLE "trades" ADD COLUMN "confidence" integer;--> statement-breakpoint
ALTER TABLE "trades" ADD COLUMN "focus_level" integer;--> statement-breakpoint
ALTER TABLE "trades" ADD COLUMN "impulsivity" integer;--> statement-breakpoint
ALTER TABLE "trades" ADD COLUMN "fear_level" integer;--> statement-breakpoint
ALTER TABLE "trades" ADD COLUMN "greed_level" integer;--> statement-breakpoint
ALTER TABLE "trades" ADD COLUMN "emotional_trigger" text;--> statement-breakpoint
ALTER TABLE "trades" ADD COLUMN "emotional_notes" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "email" text NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "first_name" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "last_name" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "profile_image_url" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "is_active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role" text DEFAULT 'user' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "password_reset_token" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "password_reset_expires" timestamp;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "broker_integrations" ADD CONSTRAINT "broker_integrations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "imported_trades" ADD CONSTRAINT "imported_trades_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "imported_trades" ADD CONSTRAINT "imported_trades_broker_integration_id_broker_integrations_id_fk" FOREIGN KEY ("broker_integration_id") REFERENCES "public"."broker_integrations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "imported_trades" ADD CONSTRAINT "imported_trades_trade_id_trades_id_fk" FOREIGN KEY ("trade_id") REFERENCES "public"."trades"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_email_unique" UNIQUE("email");