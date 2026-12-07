const { ventas } = require("./datos");
const {
  totalVendido, totalVendidoM,
  unidadesVendidas, unidadesVendidasM,
  ventasPorCiudad, ventasPorCiudadM,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
} = require("./analitica");

// Compara dos resultados y muestra OK o DIFERENTE
function comparar(nombre, a, b) {
  const estado = a === b ? "OK" : "DIFERENTE";
  console.log(`${estado}  ${nombre} -> ${a} | ${b}`);
  return estado === "OK";
}

// Suma los valores de un objeto (para comprobar los totales agrupados)
function sumar(objeto) {
  return Object.values(objeto).reduce((acum, valor) => acum + valor, 0);
}

const conjuntos = [
  { nombre: "Arreglo completo", datos: ventas },
  { nombre: "Un solo elemento", datos: [ventas[0]] },
  { nombre: "Arreglo vacío", datos: [] },
  { nombre: "Solo la venta con cantidad 0", datos: [ventas[7]] },
];
const ciudades = ["Medellín", "  bogotá ", "CALI", "Armenia"];

let todoOk = true;

// 1) Ciclo vs métodos, con los mismos datos
for (const { nombre, datos } of conjuntos) {
  console.log(`\n=== ${nombre} ===`);
  if (!comparar("totalVendido", totalVendido(datos), totalVendidoM(datos))) todoOk = false;
  if (!comparar("unidadesVendidas", unidadesVendidas(datos), unidadesVendidasM(datos))) todoOk = false;
  for (const ciudad of ciudades) {
    if (!comparar(`ventasPorCiudad("${ciudad}")`, ventasPorCiudad(datos, ciudad), ventasPorCiudadM(datos, ciudad))) {
      todoOk = false;
    }
  }
}

// 2) Comprobaciones de las funciones nuevas
console.log("\n=== Comprobaciones de agrupaciones y ranking ===");

if (!comparar("suma de totalPorCiudad = totalVendido", sumar(totalPorCiudad(ventas)), totalVendido(ventas))) todoOk = false;
if (!comparar("suma de unidadesPorProducto = unidadesVendidas", sumar(unidadesPorProducto(ventas)), unidadesVendidas(ventas))) todoOk = false;

const prueba = [
  { ciudad: "Bogotá",  cantidad: 1, precio: 100 },
  { ciudad: "Bogotá ", cantidad: 1, precio: 100 },
];
if (!comparar("'Bogotá' y 'Bogotá ' en el mismo grupo", JSON.stringify(totalPorCiudad(prueba)), JSON.stringify({ "Bogotá": 200 }))) todoOk = false;

const antes = JSON.stringify(ventas);
topProductosPorValor(ventas, 3);
if (!comparar("topProductosPorValor no modifica el original", JSON.stringify(ventas), antes)) todoOk = false;

console.log(todoOk ? "\nTODO OK" : "\nHAY DIFERENCIAS");

// 3) Resultados de referencia
console.log("\nTotal por ciudad:", totalPorCiudad(ventas));
console.log("Unidades por producto:", unidadesPorProducto(ventas));
console.log("Top 3 por valor:", topProductosPorValor(ventas, 3));