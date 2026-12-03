-- CreateTable
CREATE TABLE `ProductCategory` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `summary` TEXT NOT NULL,
    `archetype` ENUM('WMS', 'DATALOGGER', 'SOFTWARE', 'PARTNER') NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,

    UNIQUE INDEX `ProductCategory_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Product` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `categoryId` VARCHAR(191) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `sku` VARCHAR(191) NOT NULL,
    `manufacturer` VARCHAR(255) NOT NULL,
    `isInHouse` BOOLEAN NOT NULL DEFAULT false,
    `subDiscipline` VARCHAR(64) NOT NULL,
    `summary` TEXT NOT NULL,
    `specs` JSON NOT NULL,
    `protocolBadges` JSON NOT NULL,
    `stages` JSON NULL,
    `datasheetUrl` VARCHAR(2048) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `published` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `Product_slug_key`(`slug`),
    INDEX `Product_categoryId_sortOrder_idx`(`categoryId`, `sortOrder`),
    INDEX `Product_subDiscipline_idx`(`subDiscipline`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BomQuoteRequest` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `company` VARCHAR(255) NULL,
    `phone` VARCHAR(64) NULL,
    `message` TEXT NOT NULL,
    `lines` JSON NOT NULL,
    `source` VARCHAR(512) NULL,
    `status` ENUM('NEW', 'REVIEWED') NOT NULL DEFAULT 'NEW',
    `isRead` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Product` ADD CONSTRAINT `Product_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `ProductCategory`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
