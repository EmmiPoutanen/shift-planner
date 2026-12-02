CREATE TABLE `demo_guard` (
	`id` integer PRIMARY KEY NOT NULL,
	`minute` integer NOT NULL,
	`count` integer NOT NULL,
	CONSTRAINT "singleton" CHECK("demo_guard"."id" = 1),
	CONSTRAINT "valid_count" CHECK(typeof("demo_guard"."count") = 'integer' AND "demo_guard"."count" >= 0)
);
--> statement-breakpoint
CREATE TABLE `demo_sessions` (
	`token_hash` text PRIMARY KEY NOT NULL,
	`snapshot` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`expires_at` integer NOT NULL,
	CONSTRAINT "valid_snapshot" CHECK(json_valid("demo_sessions"."snapshot") AND length(cast("demo_sessions"."snapshot" as blob)) <= 262144),
	CONSTRAINT "valid_revision" CHECK(typeof("demo_sessions"."revision") = 'integer' AND "demo_sessions"."revision" >= 0),
	CONSTRAINT "valid_timestamps" CHECK("demo_sessions"."expires_at" > "demo_sessions"."created_at")
);
--> statement-breakpoint
CREATE INDEX `session_expiry_idx` ON `demo_sessions` (`expires_at`);