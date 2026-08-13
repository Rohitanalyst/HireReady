CREATE TABLE `fulfillments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderPublicId` varchar(40) NOT NULL,
	`downloadKey` varchar(512),
	`deliveryToken` varchar(128),
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fulfillments_id` PRIMARY KEY(`id`),
	CONSTRAINT `fulfillments_orderPublicId_unique` UNIQUE(`orderPublicId`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`publicId` varchar(40) NOT NULL,
	`buyerName` varchar(160) NOT NULL,
	`buyerEmail` varchar(320) NOT NULL,
	`buyerPhone` varchar(32) NOT NULL,
	`amountPaise` int NOT NULL DEFAULT 19900,
	`currency` varchar(3) NOT NULL DEFAULT 'INR',
	`status` enum('created','payment_pending','paid','failed','refunded') NOT NULL DEFAULT 'created',
	`razorpayOrderId` varchar(80),
	`razorpayPaymentId` varchar(80),
	`deliveryStatus` enum('pending','ready','delivered','blocked') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_publicId_unique` UNIQUE(`publicId`)
);
--> statement-breakpoint
CREATE TABLE `paymentEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventId` varchar(120) NOT NULL,
	`eventType` varchar(120) NOT NULL,
	`orderPublicId` varchar(40),
	`signatureVerified` int NOT NULL DEFAULT 0,
	`payload` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `paymentEvents_id` PRIMARY KEY(`id`),
	CONSTRAINT `paymentEvents_eventId_unique` UNIQUE(`eventId`)
);
