CREATE TABLE `live_driver` (
	`owner` text PRIMARY KEY NOT NULL,
	`code` text NOT NULL,
	`coach` text NOT NULL,
	`route` integer NOT NULL,
	`latitude` real NOT NULL,
	`longitude` real NOT NULL,
	`accuracy` real NOT NULL,
	`speed` real,
	`observed` integer NOT NULL,
	`updated` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `live_driver_code_unique` ON `live_driver` (`code`);--> statement-breakpoint
CREATE TABLE `tickets` (
	`owner` text NOT NULL,
	`pnr` text NOT NULL,
	`document` text NOT NULL,
	`created` integer NOT NULL,
	PRIMARY KEY(`owner`, `pnr`)
);
