-- Ejecutar esto si ya tienes la BD creada y solo necesitas corregir contraseñas
USE panaderia_db;

-- Actualizar contraseñas con hash correcto (password: demo123)
UPDATE users SET password = '$2y$10$T/3ZRIqBs7w8OCd20zGgwu88NaGmhFIN7tR9weJfDMzP8UoQUJm3m' WHERE email IN (
    'admin@espigadewaza.com',
    'encargado@espigadewaza.com',
    'cajero@espigadewaza.com',
    'panadero@espigadewaza.com'
);

SELECT id, email, nombre, role, estado FROM users;
