# Rendimiento del motor de analítica – Café Origen (v0.2)

Documento técnico para los desarrolladores del marketplace. Describe cuánto trabajo y cuánta memoria usa cada función del motor, con mediciones que se pueden reproducir y una priorización de lo que conviene optimizar.

## Cómo leer este documento

- **n**: número de ventas. **k**: ventas que cumplen un filtro (k ≤ n). **g**: ciudades distintas. **p**: productos distintos. **d**: ventas de un día. **r**: clientes recurrentes.
- **Complejidad temporal**: cómo crece el trabajo al crecer n.
- **Complejidad espacial**: cómo crece la memoria adicional que usa la función, sin contar el arreglo de ventas que recibe.
- **O(1)**: no cambia con n. **O(n)**: si n se multiplica por 10, el trabajo se multiplica por 10. **O(n²)**: si n se multiplica por 10, el trabajo se multiplica por 100.

## Alcance

Incluye todas las funciones del motor (`src/analitica.js`) y la versión en cadena de `totalCiudad`, que vive en `src/comparar.js` como referencia.

No incluye:
- Las versiones con contador (`totalVendidoContado`, `ventaMayorContada`, `totalPorCiudadContado`): existen solo para medir.
- El generador de datos (`src/generador.js`).
- `titulo`, una función interna de `totalPorCiudad`: es O(1) y se mide dentro de ella.

## Entorno de medición

<!-- ENTORNO:INICIO -->
- Fecha de la medición: 28/11/2026
- Node.js: v26.13.1
- Sistema: Windows_NT 10.0.19045
- Procesador: AMD Athlon Gold 3150U with Radeon Graphics
- Memoria RAM total: 3.4 GB
- Datos: 10.000 ventas generadas al azar con src/generador.js
- Método: tiempo promedio de varias repeticiones, después de una ejecución de calentamiento
<!-- ENTORNO:FIN -->

## Tabla de rendimiento

<!-- TABLA:INICIO -->
| Función | Qué hace | Tiempo | Espacio | Justificación | Medido con 10.000 ventas |
|---|---|---|---|---|---|
| valorVenta | Calcula el valor de una venta (cantidad × precio). | O(1) | O(1) | Una multiplicación, sin ciclos. | 145.4 µs (10.000 llamadas) |
| normalizar | Quita espacios sobrantes y pasa un texto a minúsculas. | O(1) | O(1) | Trabaja sobre un texto corto (nombre de ciudad), no sobre las ventas. | 387.9 µs (10.000 llamadas) |
| totalVendido | Suma el valor de todas las ventas (ciclo for...of). | O(n) | O(1) | Un ciclo que visita cada venta una vez y un acumulador numérico. | 52.8 µs |
| unidadesVendidas | Suma las unidades vendidas en todas las ventas. | O(n) | O(1) | Un ciclo y un acumulador numérico. | 85.7 µs |
| ventaMayor | Devuelve el registro completo de la venta de mayor valor. | O(n) | O(1) | Un ciclo con 3n − 1 operaciones contadas (visitas y comparaciones). Guarda una referencia al registro, no una copia. | 135.2 µs |
| ticketPromedio | Calcula el valor promedio por venta válida (cantidad mayor que 0). | O(n) | O(1) | Un ciclo con un acumulador y un contador. | 129.7 µs |
| ventasPorCiudad | Total vendido en una ciudad, ignorando mayúsculas y espacios. | O(n) | O(1) | Un ciclo con una condición y un acumulador. | 513.1 µs |
| totalVendidoM | Igual que totalVendido, escrita con reduce. | O(n) | O(1) | reduce recorre una vez con un acumulador y no crea arreglos intermedios. | 230.1 µs |
| unidadesVendidasM | Igual que unidadesVendidas, escrita con reduce. | O(n) | O(1) | reduce recorre una vez con un acumulador y no crea arreglos intermedios. | 195.3 µs |
| ventasPorCiudadM | Igual que ventasPorCiudad, escrita con filter, map y reduce. | O(n) | O(n) | Hasta 3 recorridos; filter y map crean dos arreglos de k elementos (k ≤ n). | 1.05 ms |
| totalPorCiudad | Total vendido por cada ciudad, agrupado en un diccionario. | O(n) | O(g) | Un recorrido (2n operaciones contadas). El diccionario tiene una clave por ciudad distinta, no por venta. | 5.41 ms |
| unidadesPorProducto | Unidades vendidas por cada producto, agrupadas en un diccionario. | O(n) | O(p) | Un recorrido. El diccionario tiene una clave por producto distinto. | 754.1 µs |
| topProductosPorValor | Los k productos que más dinero generaron, de mayor a menor. | O(n + p log p) | O(p) | Un recorrido para agrupar y luego ordena p productos. Ordena una copia, no las ventas. Con pocos productos crece como n. | 842.6 µs (k = 3) |
| ventasDelDia | Resumen de un día: ventas válidas, unidades, total y ticket promedio. | O(n) | O(n) | filter recorre las n ventas y crea un arreglo con las del día (hasta n); luego varios recorridos sobre ese arreglo. | 331.6 µs (un día) |
| primeraVenta | Devuelve la primera venta del arreglo. | O(1) | O(1) | Acceso directo a la posición 0, sin recorrer nada. | 40 ns (1 llamada) |
| clientesRecurrentes | Versión original (ciclos anidados) de clientes recurrentes. Reemplazada por clientesRecurrentesMap en v1.0: el reporte ya no la usa. | O(n²) | O(n) | Ciclos anidados: n(n − 1)/2 comparaciones. includes agrega un costo oculto (peor caso O(n³)). El arreglo recurrentes crece hasta n/2. | 849.39 ms |
| totalCiudadCadena | Total de una ciudad con map, filter, map y reduce (versión de referencia, en src/comparar.js). | O(n) | O(n) | Hasta 4 recorridos y 3 arreglos nuevos; el primer map copia las n ventas. | 2.39 ms |
| totalCiudadUnaPasada | Total de una ciudad con un solo ciclo (versión elegida para el motor). | O(n) | O(1) | Un recorrido, un acumulador y ningún arreglo intermedio. | 522.9 µs |
| clientesRecurrentesSet | Clientes que compraron más de una vez, con dos Set (vistos y recurrentes). | O(n) | O(c) | Un recorrido; has y add en un Set cuestan O(1) en promedio. c = clientes distintos. | 1.11 ms |
| comprasPorCliente | Cuántas compras hizo cada cliente (Map cliente -> compras). | O(n) | O(c) | Un recorrido con get y set en un Map (O(1) en promedio); una entrada por cliente distinto. | 768.5 µs |
| clientesRecurrentesMap | Clientes recurrentes obtenidos del Map de compras (versión usada en el reporte). | O(n) | O(c) | Un recorrido de las ventas y otro de los c clientes (c ≤ n). | 814.9 µs |
| productoEstrellaPorCiudad | Producto con más unidades vendidas en cada ciudad. | O(n) | O(g·p) | Un recorrido agrupando en Maps; el máximo se busca sobre los grupos (g·p ≤ n), no sobre las ventas. | 5.69 ms |
| comboRegaloSugerido | Pareja de productos que más clientes distintos compraron. | O(n + c·p²) | O(c·p) | Un recorrido para agrupar productos por cliente y luego parejas por cliente. Con catálogo fijo (p = 5) los ciclos internos son constantes y el total es O(n). | 6.77 ms |
| clienteParaCupon | Cliente recurrente que más dinero ha gastado. | O(n) | O(c) | Un recorrido acumulando compras y gasto por cliente en un Map; el máximo se busca sobre los c clientes. | 1.08 ms |
| mejorSemana | Semana (lunes a domingo) con más ventas. | O(n) | O(s) | Un recorrido que suma por semana; la semana de cada fecha se guarda en caché. s = semanas y fechas distintas. | 1.31 ms |
<!-- TABLA:FIN -->

Notas sobre la medición:
- `valorVenta` y `normalizar` se miden con 10.000 llamadas (una por venta) porque una sola llamada es demasiado rápida para medirla. `primeraVenta` se mide con una llamada.
- `topProductosPorValor` se mide con k = 3.
- `ventasDelDia` se mide con un día que tiene ventas.
- Cómo reproducir: `node src\medirRendimiento.js` (vuelve a medir y reescribe las tablas de este documento).

## Proyección para 1.000.000 de ventas

**Método:** se toma el tiempo medido con 10.000 ventas y se multiplica por el factor que corresponde a su complejidad. Al pasar de 10.000 a 1.000.000 de ventas, n se multiplica por 100:
- O(1): el factor es 1.
- O(n): el factor es 100.
- O(n²): el factor es 100² = 10.000.

<!-- PROYECCION:INICIO -->
| Función | Tiempo | Medido con 10.000 ventas | Factor | Proyección con 1.000.000 de ventas |
|---|---|---|---|---|
| totalVendido | O(n) | 52.8 µs | ×100 | 5.28 ms |
| unidadesVendidas | O(n) | 85.7 µs | ×100 | 8.57 ms |
| ventaMayor | O(n) | 135.2 µs | ×100 | 13.52 ms |
| ticketPromedio | O(n) | 129.7 µs | ×100 | 12.97 ms |
| ventasPorCiudad | O(n) | 513.1 µs | ×100 | 51.31 ms |
| totalVendidoM | O(n) | 230.1 µs | ×100 | 23.01 ms |
| unidadesVendidasM | O(n) | 195.3 µs | ×100 | 19.53 ms |
| ventasPorCiudadM | O(n) | 1.05 ms | ×100 | 105.49 ms |
| totalPorCiudad | O(n) | 5.41 ms | ×100 | 540.91 ms |
| unidadesPorProducto | O(n) | 754.1 µs | ×100 | 75.41 ms |
| topProductosPorValor | O(n + p log p) | 842.6 µs | ×100 | 84.26 ms |
| ventasDelDia | O(n) | 331.6 µs | ×100 | 33.16 ms |
| primeraVenta | O(1) | 40 ns | ×1 | 40 ns |
| clientesRecurrentes | O(n²) | 849.39 ms | ×10.000 | 2.4 h |
| totalCiudadCadena | O(n) | 2.39 ms | ×100 | 238.67 ms |
| totalCiudadUnaPasada | O(n) | 522.9 µs | ×100 | 52.29 ms |
| clientesRecurrentesSet | O(n) | 1.11 ms | ×100 | 111.11 ms |
| comprasPorCliente | O(n) | 768.5 µs | ×100 | 76.85 ms |
| clientesRecurrentesMap | O(n) | 814.9 µs | ×100 | 81.49 ms |
| productoEstrellaPorCiudad | O(n) | 5.69 ms | ×100 | 569.01 ms |
| comboRegaloSugerido | O(n + c·p²) | 6.77 ms | ×100 | 677.03 ms |
| clienteParaCupon | O(n) | 1.08 ms | ×100 | 108.49 ms |
| mejorSemana | O(n) | 1.31 ms | ×100 | 131.05 ms |
<!-- PROYECCION:FIN -->

**Limitaciones:**
- Es un modelo, no una medición. Con 1.000.000 de ventas los datos ocupan más memoria y no caben en la caché del procesador, así que las funciones lineales pueden tardar algo más de lo proyectado.
- `topProductosPorValor` se proyecta como lineal porque hoy hay pocos productos (p = 5). Si el catálogo creciera hasta p ≈ n, el costo sería O(n log n).
- `valorVenta` y `normalizar` no se proyectan: se ejecutan dentro de las demás funciones, una vez por venta.
- Los tiempos se midieron con ventas generadas al azar; el número de operaciones de estas funciones no depende de los valores.

## Riesgos

Funciones ordenadas de mayor a menor riesgo cuando crezcan los datos.

### Criterio

1. **Cómo crece el tiempo** (peso principal): O(n²) crece mucho más rápido que O(n), y O(n) más que O(1).
2. **Tiempo proyectado con 1.000.000 de ventas**, tomado de la sección Proyección.
3. **Memoria adicional**, porque la plataforma correrá en un servidor con memoria limitada: O(n) es peor que O(g) u O(p), y estas peores que O(1).
4. **Costos ocultos**, como una búsqueda dentro de un ciclo o una función que se repite muchas veces.

Los empates se resuelven por memoria y luego por la cantidad de recorridos. El orden depende de cómo crece cada función, no de los milisegundos exactos medidos en un computador.

### Ranking

| Puesto | Función | Nivel | Motivo |
|---|---|---|---|
| 1 | clientesRecurrentes | Alto | Tiempo O(n²): con 1.000.000 de ventas hace unas 500.000 millones de comparaciones. Además, `includes` dentro de los ciclos le agrega un costo oculto (peor caso O(n³)) y su memoria es O(n). |
| 2 | totalCiudadCadena | Medio-alto | Tiempo O(n), pero con hasta 4 recorridos y memoria O(n): el primer map copia las n ventas y crea 3 arreglos. Hoy es solo código de referencia, pero sería peligrosa en producción. |
| 3 | ventasPorCiudadM | Medio | Memoria O(n): filter y map crean dos arreglos intermedios. Hasta 3 recorridos. |
| 4 | ventasDelDia | Medio | Memoria O(n) en el peor caso (filter crea un arreglo con las ventas del día). Costo oculto: si se llama una vez por cada día del año, recorre las n ventas unas 365 veces. |
| 5 | topProductosPorValor | Medio | Tiempo O(n + p log p) y memoria O(p). Con pocos productos es casi lineal, pero crece si el catálogo crece. |
| 6 | totalPorCiudad, unidadesPorProducto | Bajo-medio | Tiempo O(n). Su memoria depende de cuántos grupos distintos haya (g o p), no de cuántas ventas. Crece si aparecen muchas ciudades o productos. |
| 7 | ventaMayor | Bajo | Tiempo O(n) y memoria O(1), pero con la constante más alta de las lineales (3n − 1 operaciones). |
| 8 | ticketPromedio, ventasPorCiudad, totalCiudadUnaPasada, totalVendido, unidadesVendidas, totalVendidoM, unidadesVendidasM | Bajo | Un solo recorrido, tiempo O(n) y memoria O(1). Crecen en proporción directa a los datos. |
| 9 | primeraVenta, valorVenta, normalizar | Mínimo | O(1): no dependen de n. |

## Plan de optimización

**Función de mayor riesgo:** `clientesRecurrentes`.

### ¿Qué trabajo se repite?

1. **Cada venta se compara con todas las que vienen después** (n(n − 1)/2 pares). Para saber si un cliente se repite, la función lo vuelve a buscar desde cero en cada vuelta, aunque ya haya visto sus compras anteriores.
2. **`recurrentes.includes` recorre la lista otra vez** cada vez que encuentra dos ventas del mismo cliente, para ver si ya estaba anotado, aunque ya se haya anotado antes.

En resumen: la información sobre cada cliente no se guarda en ningún lado, así que se vuelve a buscar una y otra vez.

### ¿Qué información se podría guardar para no buscarla de nuevo?

Una "libreta" (un diccionario o un `Set`) con una entrada por cliente que anote cuántas veces ha comprado. La idea:

- Recorrer las ventas **una sola vez**.
- Para cada venta, mirar la libreta: si el cliente no está, anotarlo con 1 compra; si ya está, sumarle 1.
- Cuando un cliente llega a 2 compras, agregarlo a la lista de recurrentes (una sola vez, sin `includes`).

Buscar y actualizar en un diccionario toma un tiempo casi constante, así que no hace falta recorrer ninguna lista.

### Resultado esperado (hipótesis que se debe verificar)

- **Tiempo:** de O(n²) a O(n). Con 1.000.000 de ventas pasaría de la proyección actual (ver sección Proyección) a un orden de segundos.
- **Memoria:** O(c), con c = clientes distintos (c ≤ n). Es una memoria nueva que hoy no se usa, a cambio de mucho menos tiempo.
- **Orden del resultado:** podría cambiar. Hoy los clientes salen en el orden de su primera aparición; con la libreta saldrían en el orden de su segunda compra. Por eso la comparación se hará como conjunto de clientes.

### Cómo se demostrará la mejora (siguiente paso, aún sin implementar)

1. Escribir la nueva versión sin tocar la actual.
2. Verificar que devuelve los mismos clientes (como conjunto) con los 12 datos del Día 1 y con 10.000 ventas.
3. Medir con `medirRecurrentes.js` y comprobar que al duplicar n el tiempo ya no se cuadruplica, sino que se duplica.
4. Volver a ejecutar `medirRendimiento.js` para actualizar este documento con los números nuevos.

### Estado en v1.0

El plan se ejecutó en el minireto 1 del día 3 con `clientesRecurrentesSet` y `clientesRecurrentesMap`:

| n | Original | Set | Map |
|---|---|---|---|
| 10.000 | 779,86 ms | 1,14 ms | 1,11 ms |
| 100.000 | ≈ 78,0 s (estimado) | 16,99 ms | 13,53 ms |

El riesgo número 1 del ranking quedó resuelto. Los siguientes riesgos son los de memoria O(n): `ventasPorCiudadM`, `ventasDelDia` y `totalCiudadCadena` (esta última solo como referencia).

## Funciones del reporte final

El reporte v1.0 (`src/reporte.js`) usa solo estas funciones. Ninguna es O(n²).

| Función | Tiempo | Espacio | Para qué la usa el reporte |
|---|---|---|---|
| totalVendido, unidadesVendidas | O(n) | O(1) | Resumen general |
| ventaMayor, ticketPromedio | O(n) | O(1) | Resumen general |
| totalPorCiudad | O(n) | O(g) | Ventas por ciudad |
| unidadesPorProducto | O(n) | O(p) | Unidades por producto |
| topProductosPorValor | O(n + p log p) | O(p) | Top 3 por valor |
| comprasPorCliente | O(n) | O(c) | Clientes distintos |
| clientesRecurrentesMap | O(n) | O(c) | Clientes recurrentes |
| productoEstrellaPorCiudad | O(n) | O(g·p) | Producto estrella por ciudad |
| comboRegaloSugerido | O(n) con p constante | O(c·p) | Combo de regalo |
| clienteParaCupon | O(n) | O(c) | Cliente para cupón |
| mejorSemana | O(n) | O(s) | Mejor semana |
| ventasDelDia | O(n) | O(n) en el peor caso | Resumen de dos días |

La única función O(n²) del motor, `clientesRecurrentes` (versión original), ya no se usa en el reporte: fue reemplazada por `clientesRecurrentesMap`.

Supuesto de `comboRegaloSugerido`: el catálogo es fijo (5 productos). Si el catálogo creciera mucho, el término c·p² dejaría de ser constante y habría que revisarla.

## Comparación v0.1 contra v1.0

Tiempo total de construir el reporte completo (cálculo y formato), medido con `src/medirReportes.js`.

<!-- COMPARACION:INICIO -->
| Versión | Secciones | 10.000 ventas | 100.000 ventas |
|---|---|---|---|
| v0.1 | 5 | 9.58 ms | 123.59 ms |
| v0.1 + clientes recurrentes con el algoritmo original | 6 | 1.1 s | ≈ 110.1 s (estimado) |
| v1.0 | 10 | 30.44 ms | 323.77 ms |

- Con 10.000 ventas, el reporte v1.0 es 36 veces más rápido que el v0.1 con clientes recurrentes sin optimizar.
- Con 100.000 ventas, es 340 veces más rápido (el tiempo sin optimizar es una estimación).
- El reporte v1.0 hace cinco secciones más que el v0.1 y con 100.000 ventas tarda 2.6 veces lo que tarda el v0.1: crece de forma lineal.
- Criterio de entrega (menos de 5 segundos con 100.000 ventas): CUMPLE (323.77 ms).
<!-- COMPARACION:FIN -->

Notas:
- El reporte v0.1 no tenía la sección de clientes recurrentes. La fila "v0.1 + clientes recurrentes con el algoritmo original" muestra cuánto habría costado agregarla sin optimizar (`clientesRecurrentes`, O(n²)).
- El reporte v1.0 tiene 10 secciones, cinco más que el v0.1, y todas sus funciones son O(n).
- Una celda con "≈" y "(estimado)" no se ejecutó porque habría tardado más de 1 minuto; se estimó como el tiempo medido con 10.000 ventas por 100 (porque el algoritmo original crece con el cuadrado de n).
- Medición de punta a punta (incluye iniciar Node y generar los datos), con el comando `node src/reporte.js 100000`: [1.0965285] segundos.