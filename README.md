# Café Origen – Motor de analítica de ventas (v1.0)

Programa en JavaScript (Node.js) que lee el historial de ventas de Café Origen y, con un solo comando, muestra un reporte de negocio completo en la consola. Con 100.000 ventas se genera en menos de un segundo, y sus funciones crecen de forma lineal con la cantidad de datos.

## Requisitos

- **Node.js 18 o superior** (descarga en https://nodejs.org). Para comprobar la versión: `node --version`
- **Git**, solo para clonar el repositorio.
- No hay dependencias externas: **no hace falta `npm install`**.

## Instalación

    git clone https://github.com/ST1Uon3/cafe-origen-analitica.git
    cd cafe-origen-analitica

## Cómo ejecutarlo

Reporte con los datos reales del Día 1 (12 ventas):

    node src/reporte.js

Reporte con una cantidad cualquiera de ventas generadas al azar (por ejemplo 100.000):

    node src/reporte.js 100000

Si en Windows las tildes o la `$` se ven raras, ejecuta antes `chcp 65001`.

### Otros comandos

    node src/verificar.js              (comprueba que los ciclos y los métodos dan lo mismo)
    node src/verificarRecurrentes.js   (comprueba las tres versiones de clientes recurrentes)
    node src/medirReportes.js          (compara el reporte v0.1 con el v1.0 y actualiza RENDIMIENTO.md)
    node src/medirRendimiento.js       (mide cada función y actualiza RENDIMIENTO.md)
    node src/depurar.js                (reproduce y demuestra la corrección de errores reportados)

## Qué muestra el reporte

| Sección | Qué responde |
|---|---|
| Resumen general | Total vendido, unidades, ticket promedio, ventas válidas y venta mayor |
| Ventas por ciudad | Cuánto se vendió en cada ciudad |
| Unidades por producto | Ranking de productos por unidades |
| Top 3 productos por valor | Los tres productos que más dinero generaron |
| Clientes recurrentes | Cuántos clientes compraron más de una vez |
| Producto estrella por ciudad | El producto más vendido en cada ciudad |
| Combo de regalo sugerido | La pareja de productos que más clientes compraron |
| Cliente para cupón | El cliente recurrente que más gastó |
| Mejor semana | La semana (lunes a domingo) con más ventas |
| Resumen de un día | Un día con ventas y uno sin ventas |

## Preguntas que responde

- ¿Cuánto se vendió en total y cuántas unidades salieron?
- ¿Cuál fue la venta más grande y cuánto gasta en promedio un cliente por compra?
- ¿Cuánto se vendió en cada ciudad y qué producto es el estrella de cada una?
- ¿Qué productos venden más unidades y cuáles generan más dinero?
- ¿Cuántos clientes son recurrentes y a cuál conviene darle un cupón?
- ¿Qué dos productos conviene ofrecer juntos como combo de regalo?
- ¿Cuál fue la mejor semana de ventas?
- ¿Cómo le fue a la tienda en un día específico, incluso si no hubo ventas?
- ¿Cuánto crece el trabajo y la memoria de cada función cuando crecen los datos?

## Estructura del proyecto

    cafe-origen-analitica/
    ├── src/
    │   ├── datos.js                 ventas originales (12 registros, con sus errores)
    │   ├── analitica.js             funciones de análisis del motor
    │   ├── formato.js               formato en pesos y alineación del reporte
    │   ├── reporte.js               reporte final v1.0 (punto de entrada)
    │   ├── reporteV01.js            reporte de la v0.1, para compararlo
    │   ├── generador.js             genera historiales de n ventas
    │   ├── explorar.js              exploración inicial de los datos
    │   ├── verificar.js             ciclos contra métodos
    │   ├── verificarRecurrentes.js  versiones de clientes recurrentes
    │   ├── depurar.js               errores reportados por la gerente
    │   ├── medir.js                 conteo de operaciones
    │   ├── medirRecurrentes.js      diagnóstico del algoritmo original
    │   ├── medirOptimizacion.js     original contra Set y Map
    │   ├── medirRendimiento.js      mide todas las funciones
    │   ├── medirReportes.js         compara el reporte v0.1 con el v1.0
    │   └── comparar.js              cadena de métodos contra una pasada
    ├── RENDIMIENTO.md               informe técnico: complejidad, proyección y riesgos
    ├── bitacora.md                  decisiones, planes, mediciones y cierre de la semana
    └── README.md                    este documento

## Rendimiento

Cada función está clasificada en tiempo y memoria en [RENDIMIENTO.md](RENDIMIENTO.md), con mediciones reales, una proyección a 1.000.000 de ventas y la comparación entre la v0.1 y la v1.0. La mejora principal fue reemplazar el algoritmo de clientes recurrentes, que tardaba minutos con 100.000 ventas, por uno con `Set` y `Map` que tarda milisegundos.

## Decisiones importantes

- Los datos originales no se modifican: la limpieza se hace al calcular (por ejemplo, "medellín" y "Medellín" cuentan como la misma ciudad).
- Las ventas con cantidad 0 no cuentan como ventas válidas en el ticket promedio, pero sí cuentan como compra de un cliente.
- Un día sin ventas muestra "Sin ventas" y un ticket promedio de 0, nunca `NaN`.
- Si hay empates (producto estrella, combo, cupón, semana), gana el primero por orden alfabético.

## Versiones

- **v0.1**: reporte básico por consola y depuración de errores reportados.
- **v0.2**: informe técnico de rendimiento (`RENDIMIENTO.md`).
- **v1.0**: clientes recurrentes optimizados, cinco secciones nuevas en el reporte y comparación de rendimiento con la v0.1.

## Solución de problemas

- **`node` no se reconoce como comando:** instala Node.js y abre una terminal nueva.
- **`Cannot find module`:** ejecuta los comandos desde la carpeta `cafe-origen-analitica`, no desde `src`.
- **Parámetro no válido:** el número de ventas debe ser un entero positivo, por ejemplo `node src/reporte.js 5000`.