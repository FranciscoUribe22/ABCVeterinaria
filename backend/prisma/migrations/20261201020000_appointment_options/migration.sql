-- AlterTable
ALTER TABLE `appointments` MODIFY `status` ENUM('PENDIENTE', 'PROPUESTA', 'CONFIRMADA', 'CANCELADA', 'ATENDIDA') NOT NULL DEFAULT 'PENDIENTE';

-- CreateTable
CREATE TABLE `appointment_options` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `appointment_id` INTEGER NOT NULL,
    `proposed_at` DATETIME(3) NOT NULL,
    `selected` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `appointment_options_appointment_id_idx`(`appointment_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `appointment_options` ADD CONSTRAINT `appointment_options_appointment_id_fkey` FOREIGN KEY (`appointment_id`) REFERENCES `appointments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

