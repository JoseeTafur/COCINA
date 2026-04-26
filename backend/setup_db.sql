-- 1. Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS contable_cocina_db;
USE contable_cocina_db;

-- 2. Crear la tabla de facturas con la estructura exacta utilizada
CREATE TABLE IF NOT EXISTS facturas (
    id INT(11) NOT NULL AUTO_INCREMENT,
    codigo_unico VARCHAR(255) NOT NULL,
    fecha DATETIME NOT NULL,
    medio_pago VARCHAR(100) NOT NULL,
    cliente_nombre VARCHAR(255) NOT NULL,
    cliente_documento VARCHAR(20) NOT NULL,
    cliente_direccion VARCHAR(255) DEFAULT 'Recojo en tienda',
    xml_sin_firmar TEXT DEFAULT NULL,
    xml_firmado TEXT DEFAULT NULL,
    pdf_a4 TEXT DEFAULT NULL,
    pdf_ticket TEXT DEFAULT NULL,
    situacion VARCHAR(50) DEFAULT 'Canjeado',
    orden_id_mongo VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY (codigo_unico)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
