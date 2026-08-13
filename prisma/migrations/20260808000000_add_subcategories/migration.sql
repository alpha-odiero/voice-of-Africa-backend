-- AlterTable: add the icon column to existing categories.
ALTER TABLE `categories` ADD COLUMN `icon` VARCHAR(64) NULL;

-- CreateTable: subcategories (second-level topics under a category).
CREATE TABLE `subcategories` (
    `id` VARCHAR(36) NOT NULL,
    `categoryId` VARCHAR(36) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `description` TEXT NULL,
    `icon` VARCHAR(64) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `subcategories_categoryId_name_key`(`categoryId`, `name`),
    UNIQUE INDEX `subcategories_categoryId_slug_key`(`categoryId`, `slug`),
    INDEX `subcategories_categoryId_idx`(`categoryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AlterTable: primary category + optional subcategory on stories.
-- Note: the column additions and the index are split into separate statements
-- because TiDB cannot add an index on a column created in the same ALTER.
ALTER TABLE `stories` ADD COLUMN `categoryId` VARCHAR(36) NULL,
    ADD COLUMN `subcategoryId` VARCHAR(36) NULL;
ALTER TABLE `stories` ADD INDEX `stories_categoryId_idx`(`categoryId`);

-- AddForeignKey
ALTER TABLE `subcategories` ADD CONSTRAINT `subcategories_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `stories` ADD CONSTRAINT `stories_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `stories` ADD CONSTRAINT `stories_subcategoryId_fkey` FOREIGN KEY (`subcategoryId`) REFERENCES `subcategories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Seed the canonical category rows (stable ids used by the frontend).
-- `ON DUPLICATE KEY UPDATE` keeps the migration safe to re-run; on a fresh
-- database it inserts the exact rows the client validates against.
INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `icon`, `createdAt`, `updatedAt`) VALUES
('cat-folklore', 'Folklore', 'folklore', 'Tales passed down through generations — fables, tricksters, proverbs, and oral storytelling traditions.', 'scroll-text', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-myths-legends', 'Myths & Legends', 'myths-legends', 'Creation myths, legendary heroes, and epic sagas that explain the world and our place in it.', 'sparkles', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-history', 'History', 'history', 'True stories from the past — kingdoms, empires, resistance, and the people who shaped Africa.', 'landmark', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-culture-traditions', 'Culture & Traditions', 'culture-traditions', 'Rituals, ceremonies, food, fashion, music, and the everyday traditions that define communities.', 'palette', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-romance', 'Romance', 'romance', 'Love stories in all their forms — first meetings, long separations, and everything in between.', 'heart', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-horror-mystery', 'Horror & Mystery', 'horror-mystery', 'Hauntings, unsolved puzzles, and spine-tingling tales that keep you awake long after dark.', 'moon', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-comedy', 'Comedy', 'comedy', 'Humour, satire, and witty observations about family, work, and modern African life.', 'laugh', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-adventure', 'Adventure', 'adventure', 'Journeys across mountains, deserts, rivers, and cities — quests real and imagined.', 'compass', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-fantasy', 'Fantasy', 'fantasy', 'Imagined worlds, magic systems, and speculative fiction rooted in African imagination.', 'feather', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-inspirational', 'Inspirational', 'inspirational', 'Stories of courage, resilience, and hope that encourage us to keep going.', 'sun', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-childrens-stories', 'Children''s Stories', 'childrens-stories', 'Delightful tales for young readers — playful, moral, and full of wonder.', 'toy-brick', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-educational', 'Educational', 'educational', 'Informative stories that teach science, nature, history, and how the world works.', 'graduation-cap', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-life-stories', 'Life Stories', 'life-stories', 'Personal essays, memoirs, and intimate reflections on lived experience.', 'book-open', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-modern-africa', 'Modern Africa', 'modern-africa', 'Contemporary life across the continent — cities, culture, politics, and daily hustle.', 'globe', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-spirituality', 'Spirituality', 'spirituality', 'Faith, ritual, ancestral wisdom, and the search for meaning beyond the visible.', 'flower-2', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('cat-technology', 'Technology', 'technology', 'Innovation and the digital world — from mobile money to artificial intelligence.', 'cpu', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE
    `name` = VALUES(`name`),
    `description` = VALUES(`description`),
    `icon` = VALUES(`icon`),
    `updatedAt` = VALUES(`updatedAt`);

-- Seed the canonical subcategory rows (all under `cat-technology`).
INSERT INTO `subcategories` (`id`, `categoryId`, `name`, `slug`, `description`, `icon`, `createdAt`, `updatedAt`) VALUES
('sub-artificial-intelligence', 'cat-technology', 'Artificial Intelligence', 'artificial-intelligence', 'Machine learning, large language models, and the promise and peril of AI.', 'bot', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-software-programming', 'cat-technology', 'Software & Programming', 'software-programming', 'Building software, writing code, and the craft of engineering.', 'code-2', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-cybersecurity', 'cat-technology', 'Cybersecurity', 'cybersecurity', 'Hackers, data protection, and the fight to keep digital systems safe.', 'shield-check', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-startups-innovation', 'cat-technology', 'Startups & Innovation', 'startups-innovation', 'Founders, venture capital, and bold new ideas across the continent.', 'rocket', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-mobile-technology', 'cat-technology', 'Mobile Technology', 'mobile-technology', 'Smartphones, feature phones, mobile money, and apps for every pocket.', 'smartphone', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-internet-digital-life', 'cat-technology', 'Internet & Digital Life', 'internet-digital-life', 'Online culture, social media, connectivity, and life in the digital age.', 'wifi', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-tech-careers', 'cat-technology', 'Tech Careers', 'tech-careers', 'Working in tech — jobs, skills, and building a career from anywhere.', 'briefcase', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-african-tech-companies', 'cat-technology', 'African Tech Companies', 'african-tech-companies', 'The startups, companies, and unicorns built by African founders and engineers.', 'building-2', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-inventions-discoveries', 'cat-technology', 'Inventions & Discoveries', 'inventions-discoveries', 'Breakthroughs and bright ideas that change how people live and work.', 'lightbulb', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-technology-education', 'cat-technology', 'Technology Education', 'technology-education', 'Learning to code, teaching digital skills, and bridging the tech divide.', 'presentation', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-technology-society', 'cat-technology', 'Technology & Society', 'technology-society', 'How technology shapes culture, jobs, privacy, and everyday life.', 'users', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3)),
('sub-emerging-technology', 'cat-technology', 'Emerging Technology', 'emerging-technology', 'Frontier tech — robotics, drones, satellites, biotech, and what comes next.', 'trending-up', CURRENT_TIMESTAMP(3), CURRENT_TIMESTAMP(3))
ON DUPLICATE KEY UPDATE
    `name` = VALUES(`name`),
    `description` = VALUES(`description`),
    `icon` = VALUES(`icon`),
    `updatedAt` = VALUES(`updatedAt`);
