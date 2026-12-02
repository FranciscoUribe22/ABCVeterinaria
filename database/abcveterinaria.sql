-- MySQL dump 10.13  Distrib 8.4.13, for Linux (x86_64)
--
-- Host: localhost    Database: abcveterinaria
-- ------------------------------------------------------
-- Server version	8.4.13-0ubuntu0.26.04.2

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `_prisma_migrations`
--

DROP TABLE IF EXISTS `_prisma_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `checksum` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logs` text COLLATE utf8mb4_unicode_ci,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `applied_steps_count` int unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `_prisma_migrations`
--

LOCK TABLES `_prisma_migrations` WRITE;
/*!40000 ALTER TABLE `_prisma_migrations` DISABLE KEYS */;
INSERT INTO `_prisma_migrations` VALUES ('0e88f2a0-5c77-432b-acf8-45e1fcef0aa9','e5ab6ee57b66bf33569d6ab4cc30014d6051142de1d852256d4af353549dcd63','2026-12-02 05:05:29.101','20261201020000_appointment_options',NULL,NULL,'2026-12-02 05:05:28.843',1),('815fc46d-d05f-4276-b6d4-e25c7b3449dd','6aa1ae8bd71bafa3cc9485e1ee62d12b2fa7711f406fb6822de0c885b1b445ca','2026-12-02 04:17:11.556','20261201000000_init',NULL,NULL,'2026-12-02 04:17:09.320',1);
/*!40000 ALTER TABLE `_prisma_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `appointment_options`
--

DROP TABLE IF EXISTS `appointment_options`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointment_options` (
  `id` int NOT NULL AUTO_INCREMENT,
  `appointment_id` int NOT NULL,
  `proposed_at` datetime(3) NOT NULL,
  `selected` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `appointment_options_appointment_id_idx` (`appointment_id`),
  CONSTRAINT `appointment_options_appointment_id_fkey` FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointment_options`
--

LOCK TABLES `appointment_options` WRITE;
/*!40000 ALTER TABLE `appointment_options` DISABLE KEYS */;
INSERT INTO `appointment_options` VALUES (1,4,'2026-12-02 16:00:00.000',0,'2026-12-02 05:06:21.844'),(2,4,'2026-12-02 17:00:00.000',1,'2026-12-02 05:06:21.844'),(3,4,'2026-12-02 22:00:00.000',0,'2026-12-02 05:06:21.844'),(4,7,'2026-12-02 18:00:00.000',1,'2026-12-02 05:07:11.098'),(5,7,'2026-12-02 19:00:00.000',0,'2026-12-02 05:07:11.098'),(6,7,'2026-12-02 20:00:00.000',0,'2026-12-02 05:07:11.098');
/*!40000 ALTER TABLE `appointment_options` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `appointments`
--

DROP TABLE IF EXISTS `appointments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `client_id` int NOT NULL,
  `pet_id` int DEFAULT NULL,
  `service_id` int DEFAULT NULL,
  `preferred_at` datetime(3) NOT NULL,
  `status` enum('PENDIENTE','PROPUESTA','CONFIRMADA','CANCELADA','ATENDIDA') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDIENTE',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `appointments_client_id_idx` (`client_id`),
  KEY `appointments_pet_id_fkey` (`pet_id`),
  KEY `appointments_service_id_fkey` (`service_id`),
  CONSTRAINT `appointments_client_id_fkey` FOREIGN KEY (`client_id`) REFERENCES `clients` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `appointments_pet_id_fkey` FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `appointments_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointments`
--

LOCK TABLES `appointments` WRITE;
/*!40000 ALTER TABLE `appointments` DISABLE KEYS */;
INSERT INTO `appointments` VALUES (1,5,NULL,3,'2026-12-03 04:21:07.469','CANCELADA','primera cita','2026-12-02 04:21:07.473'),(2,9,2,4,'2026-12-17 04:34:00.000','CONFIRMADA','me urge','2026-12-02 04:35:06.596'),(3,10,NULL,3,'2026-12-04 04:39:19.735','ATENDIDA',NULL,'2026-12-02 04:39:19.739'),(4,11,NULL,1,'2026-12-02 17:00:00.000','CONFIRMADA','original','2026-12-02 05:06:21.776'),(5,12,NULL,NULL,'2026-12-02 17:00:00.000','PENDIENTE',NULL,'2026-12-02 05:06:21.938'),(6,13,NULL,NULL,'2026-12-02 16:00:00.000','PENDIENTE',NULL,'2026-12-02 05:07:08.146'),(7,14,NULL,NULL,'2026-12-02 18:00:00.000','CONFIRMADA',NULL,'2026-12-02 05:07:11.082');
/*!40000 ALTER TABLE `appointments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clients`
--

DROP TABLE IF EXISTS `clients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clients` (
  `user_id` int NOT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `clients_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clients`
--

LOCK TABLES `clients` WRITE;
/*!40000 ALTER TABLE `clients` DISABLE KEYS */;
INSERT INTO `clients` VALUES (3,'Cliente de demostración'),(4,NULL),(5,NULL),(9,NULL),(10,NULL),(11,NULL),(12,NULL),(13,NULL),(14,NULL);
/*!40000 ALTER TABLE `clients` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employees` (
  `user_id` int NOT NULL,
  `position` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `hire_date` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`user_id`),
  CONSTRAINT `employees_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES (2,'Veterinario','2026-12-02 04:17:11.814'),(6,'Veterinario','2026-12-02 04:27:07.361'),(7,'Intendente','2026-12-02 04:27:37.714'),(8,'Jefe','2026-12-02 04:28:21.999');
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expedientes`
--

DROP TABLE IF EXISTS `expedientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `expedientes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `pet_id` int NOT NULL,
  `status` enum('ABIERTO','ATENDIDO','CERRADO') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ABIERTO',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `opened_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `expedientes_pet_id_idx` (`pet_id`),
  CONSTRAINT `expedientes_pet_id_fkey` FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expedientes`
--

LOCK TABLES `expedientes` WRITE;
/*!40000 ALTER TABLE `expedientes` DISABLE KEYS */;
INSERT INTO `expedientes` VALUES (1,1,'ATENDIDO',NULL,'2026-12-02 04:18:50.678'),(2,2,'ABIERTO',NULL,'2026-12-02 04:34:21.806');
/*!40000 ALTER TABLE `expedientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoice_items`
--

DROP TABLE IF EXISTS `invoice_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invoice_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `invoice_id` int NOT NULL,
  `item_type` enum('PRODUCT','SERVICE') COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_id` int DEFAULT NULL,
  `service_id` int DEFAULT NULL,
  `description` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `quantity` int NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `line_total` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `invoice_items_invoice_id_idx` (`invoice_id`),
  KEY `invoice_items_product_id_fkey` (`product_id`),
  KEY `invoice_items_service_id_fkey` (`service_id`),
  CONSTRAINT `invoice_items_invoice_id_fkey` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `invoice_items_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `invoice_items_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoice_items`
--

LOCK TABLES `invoice_items` WRITE;
/*!40000 ALTER TABLE `invoice_items` DISABLE KEYS */;
INSERT INTO `invoice_items` VALUES (1,1,'PRODUCT',2,NULL,'Alimento para gato 3kg',2,320.00,640.00),(2,1,'SERVICE',NULL,3,'Baño y estética',1,200.00,200.00);
/*!40000 ALTER TABLE `invoice_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoices`
--

DROP TABLE IF EXISTS `invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invoices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `expediente_id` int DEFAULT NULL,
  `client_id` int NOT NULL,
  `employee_id` int NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `iva_rate` decimal(5,4) NOT NULL,
  `iva_amount` decimal(10,2) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `payment_method` enum('EFECTIVO','TARJETA','TRANSFERENCIA') COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('EMITIDA','PAGADA','CANCELADA') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'EMITIDA',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `invoices_client_id_idx` (`client_id`),
  KEY `invoices_employee_id_idx` (`employee_id`),
  KEY `invoices_created_at_idx` (`created_at`),
  KEY `invoices_expediente_id_fkey` (`expediente_id`),
  CONSTRAINT `invoices_client_id_fkey` FOREIGN KEY (`client_id`) REFERENCES `clients` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `invoices_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `invoices_expediente_id_fkey` FOREIGN KEY (`expediente_id`) REFERENCES `expedientes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoices`
--

LOCK TABLES `invoices` WRITE;
/*!40000 ALTER TABLE `invoices` DISABLE KEYS */;
INSERT INTO `invoices` VALUES (1,NULL,3,2,840.00,0.1600,134.40,974.40,'TARJETA','EMITIDA','2026-12-02 04:19:48.766');
/*!40000 ALTER TABLE `invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pets`
--

DROP TABLE IF EXISTS `pets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `client_id` int NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `species` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `breed` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sex` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `birth_date` date DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `pets_client_id_idx` (`client_id`),
  CONSTRAINT `pets_client_id_fkey` FOREIGN KEY (`client_id`) REFERENCES `clients` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pets`
--

LOCK TABLES `pets` WRITE;
/*!40000 ALTER TABLE `pets` DISABLE KEYS */;
INSERT INTO `pets` VALUES (1,4,'Firulais','Perro','Mestizo','M',NULL,'sano','2026-12-02 04:18:50.674'),(2,9,'Jared','Estafador','Nigga','H','2026-12-09','Ladra pero no muerde','2026-12-02 04:34:21.805');
/*!40000 ALTER TABLE `pets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sku` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `price` decimal(10,2) NOT NULL,
  `stock` int NOT NULL DEFAULT '0',
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `products_sku_key` (`sku`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'ALI-001','Alimento para perro 5kg','Croquetas premium',450.00,30,1,'2026-12-02 04:17:11.887','2026-12-02 04:17:11.887'),(2,'ALI-002','Alimento para gato 3kg','Croquetas de pollo',320.00,23,1,'2026-12-02 04:17:11.894','2026-12-02 04:19:48.769'),(3,'MED-001','Antipulgas','Tratamiento mensual',180.00,40,1,'2026-12-02 04:17:11.903','2026-12-02 04:17:11.903'),(4,'ACC-001','Collar ajustable','Collar de nylon',95.00,15,1,'2026-12-02 04:17:11.909','2026-12-02 04:17:11.909'),(5,'TEST-01','Producto prueba',NULL,99.50,5,1,'2026-12-02 04:17:48.036','2026-12-02 04:17:48.036');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `service_orders`
--

DROP TABLE IF EXISTS `service_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `service_orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `expediente_id` int NOT NULL,
  `employee_id` int NOT NULL,
  `service_id` int DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('ABIERTA','CERRADA') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ABIERTA',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `closed_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `service_orders_expediente_id_idx` (`expediente_id`),
  KEY `service_orders_employee_id_idx` (`employee_id`),
  KEY `service_orders_service_id_fkey` (`service_id`),
  CONSTRAINT `service_orders_employee_id_fkey` FOREIGN KEY (`employee_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `service_orders_expediente_id_fkey` FOREIGN KEY (`expediente_id`) REFERENCES `expedientes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `service_orders_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `service_orders`
--

LOCK TABLES `service_orders` WRITE;
/*!40000 ALTER TABLE `service_orders` DISABLE KEYS */;
INSERT INTO `service_orders` VALUES (1,1,2,3,'Consulta de prueba','CERRADA','2026-12-02 04:18:50.694','2026-12-02 04:18:50.704');
/*!40000 ALTER TABLE `service_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `price` decimal(10,2) NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'Consulta general','Revisión clínica general',350.00,1,'2026-12-02 04:17:11.916','2026-12-02 04:17:11.916'),(2,'Vacunación','Aplicación de vacunas',250.00,1,'2026-12-02 04:17:11.924','2026-12-02 04:17:11.924'),(3,'Baño y estética','Baño y corte de uñas',200.00,1,'2026-12-02 04:17:11.929','2026-12-02 04:17:11.929'),(4,'Desparasitación','Tratamiento antiparasitario',300.00,1,'2026-12-02 04:17:11.936','2026-12-02 04:17:11.936');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role` enum('ADMIN','EMPLOYEE','CLIENT') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'CLIENT',
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_key` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'ADMIN','Administrador General','admin@abcveterinaria.com','$2a$10$Oqa7VSii4IwX6Z0KuTHhF.ySrPIQBkWJXS1IXjujIVr/tuoOdpxM6','555-100-0001','Av. Central 100, CDMX',1,'2026-12-02 04:17:11.745','2026-12-02 04:17:11.745'),(2,'EMPLOYEE','Dr. Empleado Demo','empleado@abcveterinaria.com','$2a$10$84hOmjBsjiYklp9/VhnPR.QaZEpMTIQeqx4SUz2kyWRicX6HyzCa2','555-100-0002','Calle Clínica 45, CDMX',1,'2026-12-02 04:17:11.806','2026-12-02 04:17:11.806'),(3,'CLIENT','Cliente Demo','cliente@abcveterinaria.com','$2a$10$4fbWWe9n9OHd43bk5.8bXeGDLmbsqdTOYm.5Z9dAsukq/ilZHkvA2','555-100-0003','Calle Mascotas 22, CDMX',1,'2026-12-02 04:17:11.875','2026-12-02 04:17:11.875'),(4,'CLIENT','Dueño Prueba','dueno1796185130614@test.com','$2a$10$B4Ni2hlDpedatDLXYmm7zO8yGnptkvwmycU/axke08eQ7xDtDELc.','555',NULL,1,'2026-12-02 04:18:50.671','2026-12-02 04:18:50.671'),(5,'CLIENT','Cliente Nuevo','cli1796185267354@test.com','$2a$10$w2IUErcMn3cJsbEQnrvImOKm2CLnGEgWJnJ.EiizUEzaX8I6NRNSm',NULL,NULL,1,'2026-12-02 04:21:07.443','2026-12-02 04:21:07.443'),(6,'EMPLOYEE','Empleado Prueba','emp1796185627301@test.com','$2a$10$5KhN7ghTGhOiqsp13WyPUeSUzoUN.gycwgg/ci4yQc.iL1UXXHxj.','556',NULL,0,'2026-12-02 04:27:07.360','2026-12-02 04:27:07.388'),(7,'EMPLOYEE','Francisco Uribe','jose05franc@gmail.com','$2a$10$aTDplqPenehilGCFb1awEeW/17Oey5znJihiTQ94dCtXuK/Nyer1W','4361095932','Venustiano Carranza 59',1,'2026-12-02 04:27:37.712','2026-12-02 04:28:02.007'),(8,'EMPLOYEE','Yahir','yahirp7138@gmail.com','$2a$10$NCxFzK4yFlV7PPYLGmz4BOsU6F.9Qr2GID96XoadkeQTjKdXNJnjq','333598325','Venustiano Carranza 59',1,'2026-12-02 04:28:21.998','2026-12-02 04:28:21.998'),(9,'CLIENT','Ulises Maldonado','negrito@gmail.com','$2a$10$7gj7ByYOItwaq7ufSAIbTe17nid4NhjsAmPsT2P0.MZJnbklrEcpG',NULL,NULL,1,'2026-12-02 04:32:50.138','2026-12-02 04:32:50.138'),(10,'CLIENT','Cliente Cita','appt1796186359627@test.com','$2a$10$W.qmWso4iKzUSvAmRxgz5.kDZ1kNbo/9jiQEhAM2e4EGRaiwnMTaO',NULL,NULL,1,'2026-12-02 04:39:19.712','2026-12-02 04:39:19.712'),(11,'CLIENT','Cliente Neg','neg1796187981644@test.com','$2a$10$dXfMZxVhqWTzRcIYCnAWounUre/Nv10zOMWe1qNc7HYQwlF3pnzSe',NULL,NULL,1,'2026-12-02 05:06:21.746','2026-12-02 05:06:21.746'),(12,'CLIENT','Cliente Neg2','neg21796187981871@test.com','$2a$10$pkjmczVB.4e38sniFc1u5ObQhqGciNBv7PAX4YD7eURT4ser364uW',NULL,NULL,1,'2026-12-02 05:06:21.926','2026-12-02 05:06:21.926'),(13,'CLIENT','N2','n21796188028063@test.com','$2a$10$5qCblhf12NuwqUee86Vdwex6qJoQLrEfRFHUR9mKTYXTMVCyytLIu',NULL,NULL,1,'2026-12-02 05:07:08.122','2026-12-02 05:07:08.122'),(14,'CLIENT','N2','n21796188031013@test.com','$2a$10$lx4KmbIcY9e9t1rjsYt.zOH/bxJhvmjoh0vm40hRu6m9HWF2cWPGK',NULL,NULL,1,'2026-12-02 05:07:11.071','2026-12-02 05:07:11.071');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'abcveterinaria'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-01 23:07:27
