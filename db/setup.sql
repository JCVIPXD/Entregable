-- Crear base de datos
CREATE DATABASE IF NOT EXISTS panaderia_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE panaderia_db;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    role ENUM('Administrador', 'Encargado', 'Cajero', 'Panadero') DEFAULT 'Cajero',
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de productos
CREATE TABLE IF NOT EXISTS products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(255) NOT NULL,
    categoria VARCHAR(100),
    precio DECIMAL(10, 2) NOT NULL,
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de insumos
CREATE TABLE IF NOT EXISTS insumos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(255) NOT NULL,
    unidad VARCHAR(50) NOT NULL,
    stock_actual DECIMAL(10, 2) NOT NULL,
    stock_minimo DECIMAL(10, 2) NOT NULL,
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de movimientos de inventario
CREATE TABLE IF NOT EXISTS inventory_movements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    insumo_id INT NOT NULL,
    tipo ENUM('entrada', 'salida', 'ajuste') NOT NULL,
    cantidad DECIMAL(10, 2) NOT NULL,
    observaciones TEXT,
    user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (insumo_id) REFERENCES insumos(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Tabla de ventas
CREATE TABLE IF NOT EXISTS sales (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    metodo_pago VARCHAR(50),
    total DECIMAL(10, 2) NOT NULL,
    descuento DECIMAL(10, 2) DEFAULT 0,
    estado ENUM('completada', 'anulada') DEFAULT 'completada',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Tabla de detalles de ventas
CREATE TABLE IF NOT EXISTS sale_details (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sale_id INT NOT NULL,
    product_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Tabla de plan de producción
CREATE TABLE IF NOT EXISTS production_plan (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    fecha DATE NOT NULL,
    cantidad_planificada INT NOT NULL,
    cantidad_producida INT DEFAULT 0,
    estado ENUM('pendiente', 'en_curso', 'completado') DEFAULT 'pendiente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Tabla de pedidos especiales
CREATE TABLE IF NOT EXISTS orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    cliente_nombre VARCHAR(255) NOT NULL,
    cliente_telefono VARCHAR(20),
    cliente_email VARCHAR(255),
    tipo_producto VARCHAR(255) NOT NULL,
    cantidad INT NOT NULL,
    detalles TEXT,
    fecha_entrega DATE NOT NULL,
    precio_total DECIMAL(10, 2) NOT NULL,
    anticipo DECIMAL(10, 2),
    estado ENUM('pendiente', 'en_produccion', 'listo', 'entregado', 'cancelado') DEFAULT 'pendiente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insertar usuarios de prueba (contraseña: demo123)
INSERT INTO users (email, password, nombre, role) VALUES
('admin@espigadewaza.com', '$2y$10$T/3ZRIqBs7w8OCd20zGgwu88NaGmhFIN7tR9weJfDMzP8UoQUJm3m', 'Administrador', 'Administrador'),
('encargado@espigadewaza.com', '$2y$10$T/3ZRIqBs7w8OCd20zGgwu88NaGmhFIN7tR9weJfDMzP8UoQUJm3m', 'Encargado', 'Encargado'),
('cajero@espigadewaza.com', '$2y$10$T/3ZRIqBs7w8OCd20zGgwu88NaGmhFIN7tR9weJfDMzP8UoQUJm3m', 'Cajero', 'Cajero'),
('panadero@espigadewaza.com', '$2y$10$T/3ZRIqBs7w8OCd20zGgwu88NaGmhFIN7tR9weJfDMzP8UoQUJm3m', 'Panadero', 'Panadero');

-- Insertar productos de prueba
INSERT INTO products (nombre, categoria, precio) VALUES
('Pan Blanco', 'panes', 2.50),
('Pan Integral', 'panes', 3.00),
('Croissants', 'pasteleria', 4.50),
('Donuts', 'pasteleria', 3.50),
('Roscas', 'pasteleria', 2.50);

-- Insertar insumos de prueba
INSERT INTO insumos (nombre, unidad, stock_actual, stock_minimo) VALUES
('Harina Premium', 'kg', 2.5, 10),
('Levadura', 'g', 150, 500),
('Sal Marina', 'kg', 8, 5),
('Mantequilla', 'kg', 5.2, 3);
