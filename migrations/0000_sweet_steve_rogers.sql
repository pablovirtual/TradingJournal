CREATE TABLE "settings" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"account_size" numeric NOT NULL,
	"default_risk_percentage" numeric NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"preferred_timeframes" json,
	"favorite_symbols" json,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trades" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"symbol" text NOT NULL,
	"direction" text NOT NULL,
	"entry_price" numeric NOT NULL,
	"exit_price" numeric,
	"stop_loss" numeric NOT NULL,
	"take_profit" numeric NOT NULL,
	"position_size" numeric NOT NULL,
	"trade_date" timestamp NOT NULL,
	"close_date" timestamp,
	"risk_reward_ratio" numeric,
	"profit_loss" numeric,
	"profit_loss_percentage" numeric,
	"notes" text,
	"image_url" text,
	"rsi" numeric,
	"ac" numeric,
	"dominant_cycles" numeric,
	"support" numeric,
	"resistance" numeric,
	"ema_inclination" text,
	"setup_type" text,
	"market_condition" text,
	"duration" numeric,
	"timeframe" text,
	"entry_reason" text,
	"exit_reason" text,
	"psychological_state" text,
	"conviction" text,
	"execution" text,
	"rule_adherence" text,
	"lesson_learned" text,
	"status" text DEFAULT 'open' NOT NULL,
	"is_win" boolean,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trading_goals" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"target_value" numeric NOT NULL,
	"current_value" numeric DEFAULT '0' NOT NULL,
	"goal_type" text NOT NULL,
	"timeframe_type" text NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"reminder_frequency" text,
	"is_public" boolean DEFAULT false NOT NULL,
	"completed_date" date,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"password" text NOT NULL,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "settings" ADD CONSTRAINT "settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trades" ADD CONSTRAINT "trades_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trading_goals" ADD CONSTRAINT "trading_goals_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;