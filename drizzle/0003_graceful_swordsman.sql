ALTER TABLE `gallery_items` ADD `categorie` varchar(40);--> statement-breakpoint
ALTER TABLE `gallery_items` ADD `blur` text;--> statement-breakpoint
ALTER TABLE `gallery_items` ADD `position` varchar(40);--> statement-breakpoint
ALTER TABLE `gallery_items` ADD `cle` varchar(255);--> statement-breakpoint
ALTER TABLE `testimonials` ADD `cle` varchar(255);--> statement-breakpoint
ALTER TABLE `gallery_items` ADD CONSTRAINT `gallery_items_cle_unique` UNIQUE(`cle`);--> statement-breakpoint
ALTER TABLE `testimonials` ADD CONSTRAINT `testimonials_cle_unique` UNIQUE(`cle`);