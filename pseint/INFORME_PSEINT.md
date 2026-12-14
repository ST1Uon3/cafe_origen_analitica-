# Café Origen – Informe de rendimiento en PSeInt (v0.2 y v1.0)

Este informe acompaña los tres programas de la carpeta `pseint/`:

| Versión | Archivo | Qué hace |
|---|---|---|
| v0.1 | `v0.1_reporte.psc` | Reporte con indicadores, totales por ciudad y ranking de productos (12 ventas reales) |
| v0.2 | `v0.2_conteo_operaciones.psc` | Cuenta las operaciones de cada algoritmo para varios tamaños de n |
| v1.0 | `v1.0_optimizado.psc` | Algoritmos optimizados y comparación de operaciones antes y después |

La bitácora de casos borde (Día 1) ya está en `bitacora.md`, secciones «Casos borde detectados» y «Decisiones con arreglo vacío».

## Cómo se contó

- **+1** por cada elemento del arreglo que se visita.
- **+1** por cada comparación (incluida la búsqueda dentro de una lista).
- En `clientesRecurrentes` solo se cuentan comparaciones: las del ciclo doble y las de la búsqueda en la lista de recurrentes (el `includes` de la versión JS).
- Los datos se generan con una fórmula, no al azar, así que cada ejecución da exactamente los mismos números.

Es la misma regla de la bitácora del Día 2, por eso `totalVendido`, `ventaMayor` y `primeraVenta` coinciden con la tabla que ya tenía.

## Tabla de operaciones (v0.2)

### Algoritmos lineales

| n | totalVendido | ventaMayor | totalPorCiudad | primeraVenta |
|---|---|---|---|---|
| 100 | 100 | 299 | 346 | 1 |
| 1.000 | 1.000 | 2.999 | 3.496 | 1 |
| 10.000 | 10.000 | 29.999 | 34.996 | 1 |
| 100.000 | 100.000 | 299.999 | 349.996 | 1 |

Cuando n se multiplica por 10, las operaciones se multiplican por 10 (primeraVenta se queda en 1).

`totalPorCiudad` hace más operaciones que en la versión JS (≈3,5n contra 2n) porque en PSeInt no hay diccionarios: cada venta busca su ciudad en una lista de g = 4 ciudades. Como g es pequeño y fijo, el crecimiento sigue siendo lineal.

### clientesRecurrentes original (ciclos anidados)

| n | n(n−1)/2 | Operaciones totales | Recurrentes | Veces más que la fila anterior |
|---|---|---|---|---|
| 100 | 4.950 | 6.603 | 33 | – |
| 500 | 124.750 | 166.176 | 166 | 25,17 (n ×5) |
| 1.000 | 499.500 | 666.003 | 333 | 4,01 |
| 2.000 | 1.999.000 | 2.664.676 | 666 | 4,00 |
| 4.000 | 7.998.000 | 10.664.003 | 1.333 | 4,00 |

Al duplicar n las operaciones se cuadruplican: eso es O(n²). La diferencia entre «operaciones totales» y n(n−1)/2 es el costo oculto de buscar en la lista de recurrentes cada vez que hay una coincidencia.

## Complejidad (Big O) de cada algoritmo

| Algoritmo | Operaciones | Tiempo | Espacio extra | Por qué |
|---|---|---|---|---|
| totalVendido | n | O(n) | O(1) | Un ciclo y un acumulador |
| ventaMayor | 3n − 1 | O(n) | O(1) | Un ciclo con dos comparaciones por vuelta (una desde la segunda) |
| totalPorCiudad | ≈ 3,5n | O(n) | O(g) | Un ciclo; la búsqueda en la lista de ciudades depende de g, no de n |
| primeraVenta | 1 | O(1) | O(1) | Acceso directo a la posición 1 |
| clientesRecurrentes (original) | ≥ n(n−1)/2 | O(n²) | O(n) | Ciclo dentro de ciclo; además busca en la lista de recurrentes |

## Optimización y comparación (v1.0)

Qué se cambió:

1. **clientesRecurrentes**: se reemplazó el ciclo doble por una *libreta* (un arreglo con una casilla por cliente que cuenta sus compras). Cada venta se mira una sola vez y ya no se busca en ninguna lista. Es lo mismo que hace el `Set`/`Map` de la versión JS.
2. **totalPorCiudad**: el código de la ciudad se usa como índice del arreglo (acceso directo) en lugar de buscarlo en una lista.
3. **ventaMayor**: se parte de la primera venta como mayor, lo que elimina la comparación `mayor = 0` de cada vuelta.

| n | ventaMayor antes | después | totalPorCiudad antes | después | clientesRecurrentes antes | después | Mejora | Verificación |
|---|---|---|---|---|---|---|---|---|
| 100 | 299 | 199 | 346 | 200 | 6.603 | 233 | ×28,3 | OK |
| 500 | 1.499 | 999 | 1.746 | 1.000 | 166.176 | 1.166 | ×142,5 | OK |
| 1.000 | 2.999 | 1.999 | 3.496 | 2.000 | 666.003 | 2.333 | ×285,5 | OK |
| 2.000 | 5.999 | 3.999 | 6.996 | 4.000 | 2.664.676 | 4.666 | ×571,1 | OK |

Con n grandes solo se ejecuta la versión optimizada:

| n | Operaciones optimizada | Comparaciones mínimas de la original |
|---|---|---|
| 10.000 | 23.333 | 49.995.000 |
| 100.000 | 233.333 | 4.999.950.000 |

Resultados:

- `clientesRecurrentes` pasó de **O(n²)** a **O(n)** (2n + c operaciones). Con n = 100.000 son 233.333 operaciones en vez de más de 5.000 millones.
- `ventaMayor` y `totalPorCiudad` siguen siendo O(n): Big O no cambia, pero la constante baja (3n−1 → 2n−1 y ≈3,5n → 2n). Esto sirve para recordar que Big O dice *cómo crece* el trabajo, no cuál versión es más rápida.
- `totalVendido` y `primeraVenta` ya eran lo mejor posible (hay que visitar todas las ventas para sumarlas; la otra es constante).
- **Costo:** la libreta usa memoria O(c) (una casilla por cliente). Se paga memoria para ahorrar tiempo.
- **Orden del resultado:** los recurrentes salen en el orden de su segunda compra, no de la primera, así que la verificación los compara como conjunto (misma cantidad y misma suma de códigos).

## Resultado esperado del reporte v0.1 (12 ventas)

| Indicador | Valor |
|---|---|
| Total vendido | $ 985.000 |
| Unidades vendidas | 21 |
| Ticket promedio | $ 89.545,45 |
| Ventas válidas | 11 (el id 8 tiene cantidad 0) |
| Venta mayor | $ 168.000 (id 10, Origen Huila 500 g, C07, Pereira) |

| Ciudad | Total |
|---|---|
| Medellín (incluye «medellín» del id 5) | $ 356.000 |
| Bogotá | $ 276.000 |
| Cali | $ 185.000 |
| Pereira | $ 168.000 |

| Puesto | Producto | Unidades |
|---|---|---|
| 1 | Origen Huila 500 g | 7 |
| 2 | Origen Nariño 250 g | 6 |
| 3 | Origen Sierra 500 g | 5 |
| 4 | Prensa francesa | 2 |
| 5 | Molino manual | 1 |

## Cómo ejecutarlo

1. Abre cada `.psc` en PSeInt y pulsa **Ejecutar** (F9).
2. `v0.2` y `v1.0` generan hasta 100.000 ventas; los arreglos se declaran de ese tamaño. En v0.2 la Tabla 2 con n = 4.000 tarda unos segundos en PSeInt, y en v1.0 el tramo de la original llega hasta n = 2.000.
3. Los números impresos deben coincidir con las tablas de este informe. Si alguno difiere, avísame cuál y lo reviso.

## Limitaciones

- Los textos van sin tildes (`Narino`, `Medellin`) y el reporte muestra las ciudades en mayúsculas, para evitar problemas de codificación y de posiciones en `Subcadena`.
- La versión PSeInt corrige las mayúsculas/minúsculas de la ciudad, pero no los espacios sobrantes («Bogotá »), que en JS se resuelven con `trim`. Los 12 datos reales no tienen ese problema.
