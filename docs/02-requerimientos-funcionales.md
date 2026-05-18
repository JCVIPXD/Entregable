# 02 - Requerimientos funcionales

## Convencion

- Prioridad: Alta / Media / Baja
- Estado inicial: Propuesto (se puede ajustar en iteraciones)

## RF por modulo

### 1) Seguridad y acceso

- RF-001 (Alta): El sistema debe permitir inicio de sesion con usuario y clave.
- RF-002 (Alta): El sistema debe manejar roles (Administrador, Encargado, Cajero, Panadero).
- RF-003 (Media): El sistema debe permitir cerrar sesion de forma segura.

### 2) Gestion de productos

- RF-010 (Alta): Registrar productos (nombre, categoria, precio, estado).
- RF-011 (Alta): Editar datos de producto.
- RF-012 (Media): Activar o desactivar productos sin eliminarlos.
- RF-013 (Media): Consultar listado y busqueda por nombre/categoria.

### 3) Inventario de insumos

- RF-020 (Alta): Registrar insumos (nombre, unidad, stock actual, stock minimo).
- RF-021 (Alta): Registrar movimientos de inventario (entrada, salida, ajuste).
- RF-022 (Alta): Mostrar alerta de stock critico cuando stock <= minimo.
- RF-023 (Media): Consultar historial de movimientos por rango de fechas.

### 4) Produccion diaria

- RF-030 (Alta): Crear plan de produccion diario por producto (cantidad objetivo).
- RF-031 (Alta): Registrar cantidad producida real por producto.
- RF-032 (Media): Mostrar diferencia entre planificado y producido.
- RF-033 (Baja): Sugerir cantidades de produccion usando historial de ventas.

### 5) Ventas (Punto de venta basico)

- RF-040 (Alta): Iniciar una venta y agregar multiples productos.
- RF-041 (Alta): Calcular subtotal, impuestos (si aplica) y total.
- RF-042 (Alta): Registrar metodo de pago (efectivo, tarjeta, transferencia).
- RF-043 (Alta): Confirmar venta y generar comprobante simple.
- RF-044 (Alta): Descontar stock de producto automaticamente al confirmar venta.
- RF-045 (Media): Permitir anular venta con motivo y trazabilidad.

### 6) Pedidos especiales

- RF-050 (Media): Registrar pedidos por encargo (cliente, fecha entrega, detalle, anticipo).
- RF-051 (Media): Cambiar estado del pedido (pendiente, en produccion, entregado, cancelado).
- RF-052 (Baja): Notificar pedidos proximos a vencer (panel interno).

### 7) Reportes

- RF-060 (Alta): Generar reporte diario de ventas (total y cantidad de transacciones).
- RF-061 (Alta): Mostrar productos mas vendidos por periodo.
- RF-062 (Alta): Mostrar insumos con stock critico.
- RF-063 (Media): Exportar reportes basicos a PDF o CSV.

### 8) Administracion general

- RF-070 (Media): Gestionar usuarios (alta, edicion, activacion/desactivacion).
- RF-071 (Media): Registrar parametros del negocio (nombre, direccion, moneda).
- RF-072 (Baja): Registrar bitacora de acciones clave (auditoria basica).

## Requerimientos MVP (primera version funcional)

Para tener un sistema decente en poco tiempo, el MVP incluira:

- RF-001, RF-002
- RF-010, RF-011
- RF-020, RF-021, RF-022
- RF-030, RF-031
- RF-040, RF-041, RF-042, RF-043, RF-044
- RF-060, RF-061, RF-062

## Requerimientos para iteraciones posteriores

- Iteracion 2: RF-013, RF-023, RF-045, RF-050, RF-051, RF-070
- Iteracion 3: RF-012, RF-032, RF-063, RF-071
- Iteracion 4 (opcional): RF-033, RF-052, RF-072

## Criterios de aceptacion de ejemplo

- CA-RF-044: Dada una venta confirmada con productos validos, el sistema descuenta stock y registra el movimiento correspondiente.
- CA-RF-022: Si un insumo queda con stock menor o igual al minimo, se muestra alerta visible al encargado.
- CA-RF-060: Al cerrar jornada, se genera reporte diario con total vendido, numero de ventas y ticket promedio.
