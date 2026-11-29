const fs = require("fs");
const path = require("path");
const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");
const { construirReporteV01 } = require("./reporteV01");
const { construirReporte } = require("./reporte");

// El algoritmo original solo se ejecuta si su tiempo estimado es menor a este límite
const LIMITE_ORIGINAL_MS = 60000; // 1 minuto

function medirMs(ejecutar, repeticiones) {
  ejecutar(); // calentamiento
  const inicio = performance.now();
  for (let i = 0; i < repeticiones; i++) ejecutar();
  return (performance.now() - inicio) / repeticiones;
}

function medirUnaVez(ejecutar) {
  const inicio = performance.now();
  ejecutar();
  return performance.now() - inicio;
}

function formato(ms) {
  if (ms < 0.001) return `${(ms * 1e6).toFixed(0)} ns`;
  if (ms < 1) return `${(ms * 1000).toFixed(1)} µs`;
  if (ms < 1000) return `${ms.toFixed(2)} ms`;
  const s = ms / 1000;
  if (s < 120) return `${s.toFixed(1)} s`;
  const min = s / 60;
  if (min < 120) return `${min.toFixed(1)} min`;
  return `${(min / 60).toFixed(1)} h`;
}

const tamanos = [10000, 100000];
const mediciones = [];
let msRecurrentesPrevio = null;
let nPrevio = null;

for (const n of tamanos) {
  console.log(`Midiendo n = ${n.toLocaleString("es-CO")}...`);
  const ventas = generarVentas(n);
  const repeticiones = n <= 10000 ? 20 : 5;

  const msV01 = medirMs(() => construirReporteV01(ventas), repeticiones);
  const msV10 = medirMs(() => construirReporte(ventas, "medición"), repeticiones);

  // Clientes recurrentes con el algoritmo original: se estima si tardaría más del límite
  const estimado = msRecurrentesPrevio === null ? 0 : msRecurrentesPrevio * (n / nPrevio) ** 2;
  const ejecutado = estimado < LIMITE_ORIGINAL_MS;
  const msRecurrentes = ejecutado ? medirUnaVez(() => clientesRecurrentes(ventas)) : estimado;

  mediciones.push({
    n,
    msV01,
    msV10,
    msSinOptimizar: msV01 + msRecurrentes,
    estimado: !ejecutado,
  });
  msRecurrentesPrevio = msRecurrentes;
  nPrevio = n;
}

const [m10, m100] = mediciones;
const celda = (ms, estimado) => (estimado ? `≈ ${formato(ms)} (estimado)` : formato(ms));
const veces = (a, b) => Math.round(a / b).toLocaleString("es-CO");

const tabla = [
  "| Versión | Secciones | 10.000 ventas | 100.000 ventas |",
  "|---|---|---|---|",
  `| v0.1 | 5 | ${celda(m10.msV01)} | ${celda(m100.msV01)} |`,
  `| v0.1 + clientes recurrentes con el algoritmo original | 6 | ${celda(m10.msSinOptimizar, m10.estimado)} | ${celda(m100.msSinOptimizar, m100.estimado)} |`,
  `| v1.0 | 10 | ${celda(m10.msV10)} | ${celda(m100.msV10)} |`,
].join("\n");

const resumen = [
  "",
  `- Con 10.000 ventas, el reporte v1.0 es ${veces(m10.msSinOptimizar, m10.msV10)} veces más rápido que el v0.1 con clientes recurrentes sin optimizar${m10.estimado ? " (estimado)" : ""}.`,
  `- Con 100.000 ventas, es ${veces(m100.msSinOptimizar, m100.msV10)} veces más rápido${m100.estimado ? " (el tiempo sin optimizar es una estimación)" : ""}.`,
  `- El reporte v1.0 hace cinco secciones más que el v0.1 y con 100.000 ventas tarda ${(m100.msV10 / m100.msV01).toFixed(1)} veces lo que tarda el v0.1: crece de forma lineal.`,
  `- Criterio de entrega (menos de 5 segundos con 100.000 ventas): ${m100.msV10 < 5000 ? "CUMPLE" : "NO CUMPLE"} (${formato(m100.msV10)}).`,
].join("\n");

const bloque = tabla + "\n" + resumen;
console.log("\n" + bloque);

// Escribir el bloque dentro de RENDIMIENTO.md
const ruta = path.join(__dirname, "..", "RENDIMIENTO.md");
let texto = fs.readFileSync(ruta, "utf8");
const patron = /<!-- COMPARACION:INICIO -->[\s\S]*?<!-- COMPARACION:FIN -->/;
if (!patron.test(texto)) {
  console.log("\nAVISO: no encontré los marcadores de COMPARACION en RENDIMIENTO.md; no se escribió nada.");
} else {
  texto = texto.replace(patron, () => `<!-- COMPARACION:INICIO -->\n${bloque}\n<!-- COMPARACION:FIN -->`);
  fs.writeFileSync(ruta, texto, "utf8");
  console.log("\nRENDIMIENTO.md actualizado.");
}