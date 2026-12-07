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
} = require("./analitica");
const { pesos, fila, linea } = require("./formato");

// Reproduce el reporte de la v0.1 (5 secciones) como función, para medirlo con cualquier cantidad de ventas
function construirReporteV01(ventas) {
  const salida = [];
  const escribir = (texto = "") => salida.push(texto);
  const seccion = (titulo) => {
    escribir();
    escribir(titulo.toUpperCase());
    escribir(linea("-"));
  };

  escribir(linea("="));
  escribir("  CAFÉ ORIGEN - REPORTE DE VENTAS v0.1");
  escribir(linea("="));

  // 1. Resumen general
  let validas = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) validas++;
  }
  const mayor = ventaMayor(ventas);
  seccion("Resumen general");
  escribir(fila("Total vendido", pesos(totalVendido(ventas))));
  escribir(fila("Unidades vendidas", unidadesVendidas(ventas)));
  escribir(fila("Ticket promedio", pesos(ticketPromedio(ventas))));
  escribir(fila("Ventas válidas", validas));
  if (mayor) {
    escribir(fila("Venta mayor", pesos(valorVenta(mayor))));
    escribir(`  ${mayor.producto} - ${mayor.cliente} - ${mayor.ciudad}`);
  }

  // 2. Ventas por ciudad
  seccion("Ventas por ciudad");
  for (const [ciudad, total] of Object.entries(totalPorCiudad(ventas))) {
    escribir(fila(ciudad, pesos(total)));
  }

  // 3. Unidades por producto
  seccion("Unidades por producto");
  const ranking = Object.entries(unidadesPorProducto(ventas)).sort((a, b) => b[1] - a[1]);
  for (const [producto, unidades] of ranking) {
    escribir(fila(producto, `${unidades} uds`));
  }

  // 4. Top 3 productos por valor
  seccion("Top 3 productos por valor");
  topProductosPorValor(ventas, 3).forEach((item, i) => {
    escribir(fila(`${i + 1}. ${item.producto}`, pesos(item.total)));
  });

  // 5. Resumen de un día con ventas y uno sin ventas
  for (const fecha of ["2026-09-01", "2026-09-07"]) {
    const dia = ventasDelDia(ventas, fecha);
    seccion(`Resumen del día ${fecha}`);
    if (dia.numeroVentas === 0) {
      escribir("Sin ventas registradas este día.");
    } else {
      escribir(fila("Ventas válidas", dia.numeroVentas));
      escribir(fila("Unidades", dia.unidades));
      escribir(fila("Total vendido", pesos(dia.total)));
      escribir(fila("Ticket promedio", pesos(dia.ticketPromedio)));
    }
  }

  escribir();
  escribir(linea("="));
  return salida.join("\n");
}

module.exports = { construirReporteV01 };