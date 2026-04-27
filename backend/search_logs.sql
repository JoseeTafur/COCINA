-- Script de creación de tabla para Auditoría de Búsquedas
-- Proyecto: KitchenPro - Sistema de Control de Activos

CREATE TABLE IF NOT EXISTS search_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    query_text VARCHAR(255) NOT NULL,
    results_count INT DEFAULT 0,
    user_id VARCHAR(50) DEFAULT 'GUEST',
    user_email VARCHAR(100) DEFAULT 'N/A',
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para optimizar reportes de analítica
CREATE INDEX idx_query ON search_logs(query_text);
CREATE INDEX idx_fecha ON search_logs(fecha);
