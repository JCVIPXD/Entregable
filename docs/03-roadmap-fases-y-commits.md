# 03 - Roadmap por fases y linea de commits

## Enfoque general

Construccion incremental: cada fase deja evidencia documental y un entregable ejecutable.

## Fase 0 - Inicio y analisis

Objetivo: definir problema, alcance y backlog inicial.

Entregables:

- Problematica simulada.
- Requerimientos funcionales priorizados.
- Alcance MVP.

Commits sugeridos:

1. `docs: agregar simulacion de problematica de panaderia`
2. `docs: definir requerimientos funcionales iniciales y prioridades`
3. `docs: definir roadmap de fases y estrategia de entregas`

## Fase 1 - Modelado UML

Objetivo: representar el sistema antes de codificar.

Diagramas recomendados (minimo viable):

- Caso de uso (actores y funcionalidades principales).
- Clases de dominio (Producto, Venta, DetalleVenta, Insumo, MovimientoInventario, Produccion, Pedido, Usuario).
- Secuencia (flujo de venta y actualizacion de inventario).
- Actividad (proceso de cierre diario).

Commits sugeridos:

1. `docs(uml): agregar diagrama de casos de uso`
2. `docs(uml): agregar diagrama de clases de dominio`
3. `docs(uml): agregar diagrama de secuencia de venta`
4. `docs(uml): agregar diagrama de actividad de cierre diario`

## Fase 2 - Base tecnica del proyecto

Objetivo: dejar la aplicacion lista para crecer.

Entregables:

- Estructura del proyecto.
- Configuracion de base de datos.
- Autenticacion y roles basicos.

Commits sugeridos:

1. `feat(core): crear estructura inicial del proyecto`
2. `feat(auth): implementar login y control de roles`
3. `feat(db): crear esquema base para modulos principales`

## Fase 3 - MVP funcional

Objetivo: cubrir operaciones esenciales del negocio.

Entregables:

- CRUD productos.
- Inventario (entradas/salidas/alertas).
- Produccion diaria (plan y registro real).
- Ventas con descuento de stock.
- Reporte diario simple.

Commits sugeridos:

1. `feat(products): implementar gestion basica de productos`
2. `feat(inventory): implementar movimientos y alertas de stock`
3. `feat(production): implementar plan y registro de produccion`
4. `feat(sales): implementar flujo de venta y comprobante basico`
5. `feat(reports): agregar reporte diario y top productos`

## Fase 4 - Mejora e iteraciones

Objetivo: agregar funcionalidades de valor sin romper el MVP.

Entregables:

- Pedidos especiales.
- Anulacion de venta con trazabilidad.
- Exportacion de reportes.

Commits sugeridos:

1. `feat(orders): implementar pedidos especiales`
2. `feat(sales): permitir anulacion de ventas con motivo`
3. `feat(reports): exportar reportes a formato CSV/PDF`

## Fase 5 - Cierre y preparacion para GitHub

Objetivo: dejar repositorio limpio y presentable.

Entregables:

- README final de proyecto.
- Evidencias (capturas, diagramas, decisiones).
- Historial de commits coherente por fases.

Commits sugeridos:

1. `docs: redactar readme final con instalacion y uso`
2. `docs: agregar evidencias y conclusiones del proyecto`
3. `chore: preparar version final para publicacion en github`

## Definicion de "hecho" por fase

- Codigo ejecuta sin errores criticos.
- Modulo probado manualmente con casos basicos.
- Documentacion actualizada segun cambios.
- Commit descriptivo y enfocado a una sola intencion.
