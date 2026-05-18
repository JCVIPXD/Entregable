# Backend Setup - Panadería Premium

## Requisitos
- XAMPP instalado (MySQL + Apache + PHP)
- Base de datos MySQL activa

## Instalación

### 1. Crear Base de Datos

Abre phpMyAdmin (http://localhost/phpmyadmin) o usa MySQL CLI:

```bash
mysql -u root -p < db/setup.sql
```

Si no pide contraseña, omite `-p`.

### 2. Credenciales de Prueba

Después de ejecutar `setup.sql`, puedes usar:

| Email | Contraseña | Rol |
|-------|-----------|-----|
| admin@espigadewaza.com | demo123 | Administrador |
| encargado@espigadewaza.com | demo123 | Encargado |
| cajero@espigadewaza.com | demo123 | Cajero |
| panadero@espigadewaza.com | demo123 | Panadero |

### 3. Verificar Servidor

```bash
cd c:\xampp\htdocs\EntregableFullstack
php -S localhost:8000
```

O simplemente accede a: `http://localhost/EntregableFullstack/src/app/index.html`

## API Endpoints

### POST /api/login.php
```json
{
  "email": "admin@espigadewaza.com",
  "password": "demo123"
}
```

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": {
    "id": 1,
    "email": "admin@espigadewaza.com",
    "nombre": "Administrador",
    "role": "Administrador"
  }
}
```

## Flow

1. **Login**: Ingresa credenciales en `login.html` → API genera JWT
2. **Token**: Se guarda en `localStorage`
3. **Dashboard**: Verifica token y muestra usuario
4. **Logout**: Limpia localStorage y redirige al login

## Notas
- Los tokens expiran en 24 horas
- Solo usuarios con `estado='activo'` pueden entrar
- CORS habilitado para desarrollo local
