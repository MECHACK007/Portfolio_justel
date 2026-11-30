CREATE TABLE `admin_backup_codes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`admin_id` int NOT NULL,
	`code_hash` varchar(64) NOT NULL,
	`used_at` datetime(3),
	CONSTRAINT `admin_backup_codes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `admins` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(255) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`totp_secret` text,
	`totp_enabled` boolean NOT NULL DEFAULT false,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `admins_id` PRIMARY KEY(`id`),
	CONSTRAINT `admins_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `audit_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`admin_id` int,
	`action` varchar(80) NOT NULL,
	`cible` varchar(200) NOT NULL DEFAULT '',
	`ip` varchar(64),
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `audit_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `conferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`date` datetime NOT NULL,
	`evenement` varchar(200) NOT NULL,
	`ville` varchar(100) NOT NULL,
	`pays` varchar(100) NOT NULL,
	`theme` varchar(300) NOT NULL DEFAULT '',
	`role` varchar(150) NOT NULL DEFAULT '',
	`image` varchar(500),
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `conferences_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cv_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(120) NOT NULL,
	`email` varchar(255) NOT NULL,
	`organisation` varchar(150) NOT NULL DEFAULT '',
	`motif` text NOT NULL,
	`statut` enum('en_attente','autorisee','refusee','revoquee') NOT NULL DEFAULT 'en_attente',
	`token_hash` varchar(64),
	`expire_le` datetime(3),
	`utilise_le` datetime(3),
	`decided_at` datetime(3),
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `cv_requests_id` PRIMARY KEY(`id`),
	CONSTRAINT `cv_token` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `gallery_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`type` enum('photo','video') NOT NULL,
	`url` varchar(500) NOT NULL,
	`legende` varchar(300) NOT NULL DEFAULT '',
	`width` int,
	`height` int,
	`ordre` int NOT NULL DEFAULT 0,
	`publie` boolean NOT NULL DEFAULT true,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `gallery_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `login_attempts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ip` varchar(64) NOT NULL,
	`email` varchar(255) NOT NULL,
	`success` boolean NOT NULL DEFAULT false,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `login_attempts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `password_resets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`admin_id` int NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`expire_le` datetime(3) NOT NULL,
	`utilise_le` datetime(3),
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `password_resets_id` PRIMARY KEY(`id`),
	CONSTRAINT `password_resets_token_hash_unique` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `rate_limits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bucket` varchar(40) NOT NULL,
	`key` varchar(255) NOT NULL,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `rate_limits_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` varchar(64) NOT NULL,
	`admin_id` int NOT NULL,
	`twofa_done` boolean NOT NULL DEFAULT false,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	`last_seen_at` datetime(3) NOT NULL,
	`expire_le` datetime(3) NOT NULL,
	`ip` varchar(64),
	`user_agent` varchar(255),
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `testimonials` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nom` varchar(120) NOT NULL,
	`organisation` varchar(150) NOT NULL DEFAULT '',
	`texte` text NOT NULL,
	`photo` varchar(500),
	`publie` boolean NOT NULL DEFAULT true,
	`created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
	CONSTRAINT `testimonials_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `bc_admin` ON `admin_backup_codes` (`admin_id`);--> statement-breakpoint
CREATE INDEX `al_date` ON `audit_log` (`created_at`);--> statement-breakpoint
CREATE INDEX `cv_statut` ON `cv_requests` (`statut`);--> statement-breakpoint
CREATE INDEX `la_ip` ON `login_attempts` (`ip`,`created_at`);--> statement-breakpoint
CREATE INDEX `la_email` ON `login_attempts` (`email`,`created_at`);--> statement-breakpoint
CREATE INDEX `rl_key` ON `rate_limits` (`bucket`,`key`,`created_at`);--> statement-breakpoint
CREATE INDEX `s_admin` ON `sessions` (`admin_id`);