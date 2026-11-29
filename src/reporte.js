const { ventas: ventasDia1 } = require("./datos");
const { generarVentas } = require("./generador");
const {
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia,
  comprasPorCliente,
  clientesRecurrentesMap,
  productoEstrellaPorCiudad,
  comboRegaloSugerido,
  clienteParaCupon,
  mejorSemana,
} = require("./analitica");
const { pesos, fila, linea } = require("./formato");

// Construye el reporte completo y lo devuelve como texto (no imprime nada)
function construirReporte(ventas, descripcionDatos) {
  const salida = [];
  const escribir = (texto = "") => salida.push(texto);
  const seccion = (titulo) => {
    escribir();
    escribir(titulo.toUpperCase());
    escribir(linea("-"));
  };

  // ===== ENCABEZADO =====
  escribir(linea("="));
  escribir("  CAFÉ ORIGEN - REPORTE DE VENTAS v1.0");
  escribir(linea("="));
  escribir(`  Datos: ${descripcionDatos}`);

  // ===== 1. RESUMEN GENERAL =====
  let validas = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) validas++;
  }
  const mayor = ventaMayor(ventas);

  seccion("Resumen general");
  escribir(fila("Total vendido", pesos(totalVendido(ventas))));
  escribir(fila("Unidades vendidas", unidadesVendidas(ventas).toLocaleString("es-CO")));
  escribir(fila("Ticket promedio", pesos(ticketPromedio(ventas))));
  escribir(fila("Ventas válidas", validas.toLocaleString("es-CO")));
  if (mayor) {
    escribir(fila("Venta mayor", pesos(valorVenta(mayor))));
    escribir(`  ${mayor.producto} - ${mayor.cliente} - ${mayor.ciudad}`);
  }

  // ===== 2. VENTAS POR CIUDAD =====
  seccion("Ventas por ciudad");
  for (const [ciudad, total] of Object.entries(totalPorCiudad(ventas))) {
    escribir(fila(ciudad, pesos(total)));
  }

  // ===== 3. UNIDADES POR PRODUCTO (de mayor a menor) =====
  seccion("Unidades por producto");
  const ranking = Object.entries(unidadesPorProducto(ventas)).sort((a, b) => b[1] - a[1]);
  for (const [producto, unidades] of ranking) {
    escribir(fila(producto, `${unidades.toLocaleString("es-CO")} uds`));
  }

  // ===== 4. TOP 3 PRODUCTOS POR VALOR =====
  seccion("Top 3 productos por valor");
  topProductosPorValor(ventas, 3).forEach((item, i) => {
    escribir(fila(`${i + 1}. ${item.producto}`, pesos(item.total)));
  });

  // ===== 5. CLIENTES RECURRENTES (versión con Map, O(n)) =====
  // Son dos recorridos de n ventas cada uno: el total sigue siendo O(n)
  const totalClientes = comprasPorCliente(ventas).size;
  const recurrentes = clientesRecurrentesMap(ventas);
  const porcentaje = totalClientes > 0 ? (recurrentes.length / totalClientes) * 100 : 0;

  seccion("Clientes recurrentes");
  escribir(fila("Clientes distintos", totalClientes.toLocaleString("es-CO")));
  escribir(fila("Clientes recurrentes", recurrentes.length.toLocaleString("es-CO")));
  escribir(fila("Porcentaje de recurrentes", `${porcentaje.toFixed(1)} %`));
  escribir(`  Ejemplos: ${recurrentes.slice(0, 5).join(", ") || "ninguno"}`);

  // ===== 6. PRODUCTO ESTRELLA POR CIUDAD =====
  seccion("Producto estrella por ciudad");
  for (const estrella of productoEstrellaPorCiudad(ventas)) {
    escribir(`${estrella.ciudad.padEnd(10)} ${estrella.producto} (${estrella.unidades.toLocaleString("es-CO")} uds)`);
  }

  // ===== 7. COMBO DE REGALO SUGERIDO =====
  seccion("Combo de regalo sugerido");
  const combo = comboRegaloSugerido(ventas);
  if (combo) {
    escribir(`  ${combo.combo}`);
    escribir(fila("Clientes que compraron ambos", combo.clientes.toLocaleString("es-CO")));
  } else {
    escribir("Ningún cliente compró dos productos distintos.");
  }

  // ===== 8. CLIENTE PARA CUPÓN =====
  seccion("Cliente para cupón");
  const cupon = clienteParaCupon(ventas);
  if (cupon) {
    escribir(fila("Cliente", cupon.cliente));
    escribir(fila("Compras", cupon.compras.toLocaleString("es-CO")));
    escribir(fila("Gasto total", pesos(cupon.gasto)));
  } else {
    escribir("Todavía no hay clientes recurrentes.");
  }

  // ===== 9. MEJOR SEMANA =====
  seccion("Mejor semana");
  const semana = mejorSemana(ventas);
  if (semana) {
    escribir(`  Del ${semana.inicio} al ${semana.fin}`);
    escribir(fila("Total vendido", pesos(semana.total)));
  } else {
    escribir("No hay ventas.");
  }

  // ===== 10. RESUMEN DE UN DÍA CON VENTAS Y UNO SIN VENTAS =====
  for (const fecha of ["2026-09-01", "2026-12-31"]) {
    const dia = ventasDelDia(ventas, fecha);
    seccion(`Resumen del día ${fecha}`);
    if (dia.numeroVentas === 0) {
      escribir("Sin ventas registradas este día.");
    } else {
      escribir(fila("Ventas válidas", dia.numeroVentas.toLocaleString("es-CO")));
      escribir(fila("Unidades", dia.unidades.toLocaleString("es-CO")));
      escribir(fila("Total vendido", pesos(dia.total)));
      escribir(fila("Ticket promedio", pesos(dia.ticketPromedio)));
    }
  }

  escribir();
  escribir(linea("="));

  return salida.join("\n");
}

module.exports = { construirReporte };

// ===== Ejecución desde la terminal =====
// node src/reporte.js          -> datos reales del Día 1
// node src/reporte.js 100000   -> 100.000 ventas generadas al azar
if (require.main === module) {
  const argumento = process.argv[2];
  let ventas;
  let descripcion;
  let msDatos = 0;

  if (argumento === undefined) {
    ventas = ventasDia1;
    descripcion = `datos reales del Día 1 (${ventas.length} ventas)`;
  } else {
    const n = Number(argumento);
    if (!Number.isInteger(n) || n < 1) {
      console.error(`Parámetro no válido: "${argumento}".`);
      console.error("Escribe un número entero positivo, por ejemplo: node src/reporte.js 100000");
      process.exit(1);
    }
    const inicioDatos = performance.now();
    ventas = generarVentas(n);
    msDatos = performance.now() - inicioDatos;
    descripcion = `${n.toLocaleString("es-CO")} ventas generadas al azar`;
  }

  const inicio = performance.now();
  const texto = construirReporte(ventas, descripcion);
  const msReporte = performance.now() - inicio;

  console.log(texto);
  if (argumento !== undefined) {
    console.log(`\nDatos generados en ${msDatos.toFixed(1)} ms`);
  }
  console.log(`Reporte generado en ${msReporte.toFixed(1)} ms`);
}