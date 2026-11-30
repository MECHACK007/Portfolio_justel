CREATE TABLE `site_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`section` varchar(40) NOT NULL,
	`data` text NOT NULL,
	`ordre` int NOT NULL DEFAULT 0,
	`publie` boolean NOT NULL DEFAULT true,
	`cle` varchar(255),
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `site_items_id` PRIMARY KEY(`id`),
	CONSTRAINT `site_items_cle_unique` UNIQUE(`cle`)
);
--> statement-breakpoint
CREATE INDEX `si_section` ON `site_items` (`section`,`ordre`);