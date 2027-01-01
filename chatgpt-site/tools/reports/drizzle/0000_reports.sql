CREATE TABLE `reports` (
	`visit` text PRIMARY KEY NOT NULL,
	`day` text NOT NULL,
	`at` text NOT NULL,
	`version` text NOT NULL,
	`card` text NOT NULL,
	`os` text NOT NULL,
	`browser` text NOT NULL,
	`cores` integer NOT NULL,
	`memory` real NOT NULL,
	`screen` text NOT NULL,
	`ready` real NOT NULL,
	`seconds` real NOT NULL,
	`reached` real NOT NULL,
	`fps` real NOT NULL,
	`smallest` integer NOT NULL,
	`drops` integer NOT NULL,
	`worst` real NOT NULL,
	`errors` integer NOT NULL,
	`detail` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `reports_day` ON `reports` (`day`);
