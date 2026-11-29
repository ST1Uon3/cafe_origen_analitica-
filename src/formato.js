// Ayudas de formato compartidas por los reportes
const ANCHO = 46;

// 985000 -> "$ 985.000"
function pesos(valor) {
  return "$ " + Math.round(valor).toLocaleString("es-CO");
}

// Etiqueta a la izquierda y valor a la derecha
function fila(etiqueta, valor) {
  return etiqueta.padEnd(ANCHO - 16) + String(valor).padStart(16);
}

// Línea de un solo carácter repetido ("=" o "-")
function linea(caracter) {
  return caracter.repeat(ANCHO);
}

module.exports = { ANCHO, pesos, fila, linea };