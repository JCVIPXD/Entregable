# 01 - Simulacion de la problematica

## Contexto

La panaderia "La Espiga de Oro Waza" es un negocio local que vende pan tradicional, pan dulce, pasteles y bebidas. Actualmente trabaja con registro manual en cuadernos, calculadora y memoria del personal.

## Problema principal

No existe un sistema centralizado para ventas, inventario y produccion diaria. Esto genera errores operativos y baja capacidad de control.

## Situacion actual (AS-IS)

- Las ventas se registran en papel y al final del dia se suman manualmente.
- El inventario de insumos (harina, levadura, mantequilla, azucar, etc.) no tiene control en tiempo real.
- La produccion diaria se decide "a ojo" segun experiencia, sin datos historicos confiables.
- Los productos terminados pueden agotarse antes de tiempo o sobrar al cierre.
- No hay seguimiento formal de pedidos especiales (pasteles por encargo).
- El cierre de caja y reporte diario toma demasiado tiempo.

## Consecuencias

- Perdida de ventas por falta de stock de productos clave.
- Desperdicio por sobreproduccion.
- Dificultad para estimar costos y margen por producto.
- Errores en caja (faltantes o sobrantes sin trazabilidad).
- Dependencia de personas especificas para operar.

## Objetivo del sistema (TO-BE)

Implementar un sistema de gestion para panaderia que permita:

- Registrar ventas de manera rapida y confiable.
- Controlar inventario de insumos y productos.
- Planificar y registrar produccion diaria.
- Gestionar pedidos especiales.
- Generar reportes basicos para toma de decisiones.

## Actores del negocio

- Cajero/a: registra ventas y cobros.
- Panadero/a: consulta y actualiza produccion.
- Encargado/a: administra inventario, productos y reportes.
- Administrador/a: configura usuarios, precios y politicas.

## Restricciones reales (simuladas)

- Presupuesto limitado.
- Tiempo limitado de desarrollo.
- Personal con bajo nivel tecnico.
- Se necesita una interfaz simple y flujo rapido.

## Criterio de exito inicial

Se considera exitoso si, al menos, el sistema logra:

1. Registrar ventas con detalle de productos y total.
2. Actualizar stock de forma automatica al vender.
3. Registrar entradas/salidas de inventario.
4. Emitir reporte diario simple (ventas + productos mas vendidos + stock critico).
