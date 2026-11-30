CREATE TABLE `page_views` (
	`id` int AUTO_INCREMENT NOT NULL,
	`path` varchar(300) NOT NULL,
	`visitor` varchar(32) NOT NULL,
	`referrer` varchar(120),
	`device` enum('mobile','tablette','ordinateur') NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `page_views_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `pv_date` ON `page_views` (`created_at`);--> statement-breakpoint
CREATE INDEX `pv_visitor` ON `page_views` (`created_at`,`visitor`);