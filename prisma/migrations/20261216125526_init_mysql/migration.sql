-- CreateTable
CREATE TABLE `admins` (
    `id` VARCHAR(36) NOT NULL,
    `username` VARCHAR(80) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `full_name` VARCHAR(150) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `admins_username_key`(`username`),
    UNIQUE INDEX `admins_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sessions` (
    `id` VARCHAR(36) NOT NULL,
    `token_hash` VARCHAR(128) NOT NULL,
    `admin_id` VARCHAR(36) NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `revoked_at` DATETIME(3) NULL,
    `ip_address` VARCHAR(64) NULL,
    `user_agent` VARCHAR(512) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `sessions_token_hash_key`(`token_hash`),
    INDEX `sessions_admin_id_idx`(`admin_id`),
    INDEX `sessions_expires_at_idx`(`expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `members` (
    `id` VARCHAR(36) NOT NULL,
    `member_type` ENUM('SISWA', 'GURU') NOT NULL,
    `identity_number` VARCHAR(64) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `class_name` VARCHAR(50) NULL,
    `position_title` VARCHAR(100) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `archived_at` DATETIME(3) NULL,
    `created_by_id` VARCHAR(36) NULL,
    `updated_by_id` VARCHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `members_identity_number_key`(`identity_number`),
    INDEX `members_name_idx`(`name`),
    INDEX `members_member_type_is_active_idx`(`member_type`, `is_active`),
    INDEX `members_class_name_idx`(`class_name`),
    INDEX `members_archived_at_idx`(`archived_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `categories` (
    `id` VARCHAR(36) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(120) NOT NULL,
    `description` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `categories_name_key`(`name`),
    UNIQUE INDEX `categories_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `shelves` (
    `id` VARCHAR(36) NOT NULL,
    `code` VARCHAR(40) NOT NULL,
    `label` VARCHAR(120) NOT NULL,
    `location_note` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `shelves_code_key`(`code`),
    UNIQUE INDEX `shelves_label_key`(`label`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `books` (
    `id` VARCHAR(36) NOT NULL,
    `code` VARCHAR(64) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `author` VARCHAR(191) NOT NULL,
    `publisher` VARCHAR(150) NULL,
    `publish_year` INTEGER NULL,
    `category_id` VARCHAR(36) NOT NULL,
    `language` VARCHAR(60) NOT NULL DEFAULT 'Indonesia',
    `isbn` VARCHAR(32) NULL,
    `synopsis` TEXT NULL,
    `table_of_contents` TEXT NULL,
    `cover_key` VARCHAR(255) NULL,
    `is_featured` BOOLEAN NOT NULL DEFAULT false,
    `archived_at` DATETIME(3) NULL,
    `created_by_id` VARCHAR(36) NULL,
    `updated_by_id` VARCHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `books_code_key`(`code`),
    UNIQUE INDEX `books_slug_key`(`slug`),
    INDEX `books_title_idx`(`title`),
    INDEX `books_author_idx`(`author`),
    INDEX `books_category_id_idx`(`category_id`),
    INDEX `books_publish_year_idx`(`publish_year`),
    INDEX `books_is_featured_archived_at_idx`(`is_featured`, `archived_at`),
    INDEX `books_archived_at_idx`(`archived_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `book_copies` (
    `id` VARCHAR(36) NOT NULL,
    `book_id` VARCHAR(36) NOT NULL,
    `copy_code` VARCHAR(80) NOT NULL,
    `shelf_id` VARCHAR(36) NOT NULL,
    `status` ENUM('TERSEDIA', 'DIPINJAM', 'RUSAK', 'HILANG', 'PERBAIKAN') NOT NULL DEFAULT 'TERSEDIA',
    `notes` TEXT NULL,
    `archived_at` DATETIME(3) NULL,
    `created_by_id` VARCHAR(36) NULL,
    `updated_by_id` VARCHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `book_copies_copy_code_key`(`copy_code`),
    INDEX `book_copies_book_id_status_archived_at_idx`(`book_id`, `status`, `archived_at`),
    INDEX `book_copies_shelf_id_idx`(`shelf_id`),
    INDEX `book_copies_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `loans` (
    `id` VARCHAR(36) NOT NULL,
    `loan_number` VARCHAR(64) NOT NULL,
    `idempotency_key` VARCHAR(100) NOT NULL,
    `member_id` VARCHAR(36) NOT NULL,
    `admin_id` VARCHAR(36) NOT NULL,
    `borrowed_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `status` ENUM('TERBUKA', 'SEBAGIAN', 'SELESAI') NOT NULL DEFAULT 'TERBUKA',
    `member_type_snapshot` ENUM('SISWA', 'GURU') NOT NULL,
    `member_class_snapshot` VARCHAR(50) NULL,
    `policy_version` INTEGER NOT NULL,
    `policy_snapshot_json` TEXT NOT NULL,
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `loans_loan_number_key`(`loan_number`),
    UNIQUE INDEX `loans_idempotency_key_key`(`idempotency_key`),
    INDEX `loans_member_id_status_idx`(`member_id`, `status`),
    INDEX `loans_borrowed_at_idx`(`borrowed_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `loan_items` (
    `id` VARCHAR(36) NOT NULL,
    `loan_id` VARCHAR(36) NOT NULL,
    `copy_id` VARCHAR(36) NOT NULL,
    `active_copy_id` VARCHAR(36) NULL,
    `due_on` DATE NOT NULL,
    `closed_at` DATETIME(3) NULL,
    `close_outcome` ENUM('DIKEMBALIKAN_BAIK', 'DIKEMBALIKAN_RUSAK', 'HILANG') NULL,
    `title_snapshot` VARCHAR(191) NOT NULL,
    `category_snapshot` VARCHAR(100) NOT NULL,
    `copy_code_snapshot` VARCHAR(80) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `loan_items_active_copy_id_key`(`active_copy_id`),
    INDEX `loan_items_loan_id_idx`(`loan_id`),
    INDEX `loan_items_copy_id_idx`(`copy_id`),
    INDEX `loan_items_due_on_closed_at_idx`(`due_on`, `closed_at`),
    INDEX `loan_items_closed_at_idx`(`closed_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `returns` (
    `id` VARCHAR(36) NOT NULL,
    `loan_item_id` VARCHAR(36) NOT NULL,
    `returned_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `condition` ENUM('BAIK', 'RUSAK') NOT NULL,
    `notes` TEXT NULL,
    `admin_id` VARCHAR(36) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `returns_loan_item_id_key`(`loan_item_id`),
    INDEX `returns_returned_at_idx`(`returned_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `condition_events` (
    `id` VARCHAR(36) NOT NULL,
    `copy_id` VARCHAR(36) NOT NULL,
    `loan_item_id` VARCHAR(36) NULL,
    `old_status` ENUM('TERSEDIA', 'DIPINJAM', 'RUSAK', 'HILANG', 'PERBAIKAN') NOT NULL,
    `new_status` ENUM('TERSEDIA', 'DIPINJAM', 'RUSAK', 'HILANG', 'PERBAIKAN') NOT NULL,
    `reason` TEXT NOT NULL,
    `occurred_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `admin_id` VARCHAR(36) NOT NULL,

    INDEX `condition_events_copy_id_occurred_at_idx`(`copy_id`, `occurred_at`),
    INDEX `condition_events_occurred_at_idx`(`occurred_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `renewals` (
    `id` VARCHAR(36) NOT NULL,
    `loan_item_id` VARCHAR(36) NOT NULL,
    `old_due_on` DATE NOT NULL,
    `new_due_on` DATE NOT NULL,
    `admin_id` VARCHAR(36) NOT NULL,
    `renewed_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `notes` TEXT NULL,

    INDEX `renewals_loan_item_id_idx`(`loan_item_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `fines` (
    `id` VARCHAR(36) NOT NULL,
    `loan_item_id` VARCHAR(36) NOT NULL,
    `overdue_days` INTEGER NOT NULL,
    `daily_rate_snapshot` INTEGER NOT NULL,
    `amount` INTEGER NOT NULL,
    `calculated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `admin_id` VARCHAR(36) NOT NULL,

    UNIQUE INDEX `fines_loan_item_id_key`(`loan_item_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `library_settings` (
    `id` INTEGER NOT NULL DEFAULT 1,
    `version` INTEGER NOT NULL DEFAULT 1,
    `student_max_books` INTEGER NOT NULL DEFAULT 2,
    `student_loan_days` INTEGER NOT NULL DEFAULT 7,
    `teacher_max_books` INTEGER NOT NULL DEFAULT 3,
    `teacher_loan_days` INTEGER NOT NULL DEFAULT 14,
    `renewal_enabled` BOOLEAN NOT NULL DEFAULT false,
    `renewal_max_count` INTEGER NOT NULL DEFAULT 1,
    `renewal_extra_days` INTEGER NOT NULL DEFAULT 3,
    `fine_enabled` BOOLEAN NOT NULL DEFAULT false,
    `fine_daily_amount` INTEGER NOT NULL DEFAULT 500,
    `school_name` VARCHAR(150) NOT NULL DEFAULT 'SMP Negeri 2 Pagar Alam',
    `address` TEXT NULL,
    `phone` VARCHAR(60) NULL,
    `email` VARCHAR(150) NULL,
    `opening_hours_json` TEXT NULL,
    `open_weekdays_json` VARCHAR(60) NOT NULL DEFAULT '[1,2,3,4,5,6]',
    `profile_description` TEXT NULL,
    `rules_markdown` TEXT NULL,
    `updated_by_id` VARCHAR(36) NULL,
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `calendar_days` (
    `id` VARCHAR(36) NOT NULL,
    `date` DATE NOT NULL,
    `is_open` BOOLEAN NOT NULL,
    `label` VARCHAR(150) NOT NULL,
    `updated_by_id` VARCHAR(36) NULL,
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `calendar_days_date_key`(`date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `announcements` (
    `id` VARCHAR(36) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `published_at` DATETIME(3) NULL,
    `expires_at` DATETIME(3) NULL,
    `is_published` BOOLEAN NOT NULL DEFAULT false,
    `created_by_id` VARCHAR(36) NULL,
    `updated_by_id` VARCHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `announcements_is_published_published_at_expires_at_idx`(`is_published`, `published_at`, `expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `activity_logs` (
    `id` VARCHAR(36) NOT NULL,
    `admin_id` VARCHAR(36) NOT NULL,
    `action` VARCHAR(80) NOT NULL,
    `target_type` VARCHAR(60) NOT NULL,
    `target_id` VARCHAR(64) NULL,
    `summary` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `activity_logs_created_at_idx`(`created_at`),
    INDEX `activity_logs_target_type_target_id_idx`(`target_type`, `target_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `admins`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `books` ADD CONSTRAINT `books_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `book_copies` ADD CONSTRAINT `book_copies_book_id_fkey` FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `book_copies` ADD CONSTRAINT `book_copies_shelf_id_fkey` FOREIGN KEY (`shelf_id`) REFERENCES `shelves`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `loans` ADD CONSTRAINT `loans_member_id_fkey` FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `loans` ADD CONSTRAINT `loans_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `admins`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `loan_items` ADD CONSTRAINT `loan_items_loan_id_fkey` FOREIGN KEY (`loan_id`) REFERENCES `loans`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `loan_items` ADD CONSTRAINT `loan_items_copy_id_fkey` FOREIGN KEY (`copy_id`) REFERENCES `book_copies`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `returns` ADD CONSTRAINT `returns_loan_item_id_fkey` FOREIGN KEY (`loan_item_id`) REFERENCES `loan_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `returns` ADD CONSTRAINT `returns_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `admins`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `condition_events` ADD CONSTRAINT `condition_events_copy_id_fkey` FOREIGN KEY (`copy_id`) REFERENCES `book_copies`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `condition_events` ADD CONSTRAINT `condition_events_loan_item_id_fkey` FOREIGN KEY (`loan_item_id`) REFERENCES `loan_items`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `condition_events` ADD CONSTRAINT `condition_events_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `admins`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `renewals` ADD CONSTRAINT `renewals_loan_item_id_fkey` FOREIGN KEY (`loan_item_id`) REFERENCES `loan_items`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `renewals` ADD CONSTRAINT `renewals_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `admins`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fines` ADD CONSTRAINT `fines_loan_item_id_fkey` FOREIGN KEY (`loan_item_id`) REFERENCES `loan_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fines` ADD CONSTRAINT `fines_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `admins`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `activity_logs` ADD CONSTRAINT `activity_logs_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `admins`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
