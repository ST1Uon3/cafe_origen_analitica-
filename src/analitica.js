function valorVenta(venta) {
  return venta.cantidad * venta.precio;
}


// Patrón ACUMULADOR: suma el valor de todas las ventas
function totalVendido(ventas) {
  let total = 0;
  for (const venta of ventas) {
    total = total + valorVenta(venta);
  }
  return total;
}

// Patrón ACUMULADOR: suma las unidades de todas las ventas
function unidadesVendidas(ventas) {
  let unidades = 0;
  for (const venta of ventas) {
    unidades = unidades + venta.cantidad;
  }
  return unidades;
}

// Patrón MÁXIMO: devuelve el registro completo de la venta de mayor valor
function ventaMayor(ventas) {
  let mayor = null; // todavía no hemos visto ninguna venta
  for (const venta of ventas) {
    if (mayor === null || valorVenta(venta) > valorVenta(mayor)) {
      mayor = venta;
    }
  }
  return mayor;
}


// Patrones ACUMULADOR + CONTADOR, solo con ventas válidas (cantidad > 0)
function ticketPromedio(ventas) {
  let total = 0;
  let validas = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total = total + valorVenta(venta);
      validas = validas + 1;
    }
  }
  if (validas === 0) {
    return 0; // evita dividir entre cero
  }
  return total / validas;
}


// Deja un texto en minúsculas y sin espacios sobrantes para poder compararlo
function normalizar(texto) {
  return texto.trim().toLowerCase();
}

// Patrón ACUMULADOR con CONDICIÓN: total vendido en una ciudad
function ventasPorCiudad(ventas, ciudad) {
  const buscada = normalizar(ciudad);
  let total = 0;
  for (const venta of ventas) {
    if (normalizar(venta.ciudad) === buscada) {
      total = total + valorVenta(venta);
    }
  }
  return total;
}

// ===== Versiones con métodos de arreglo (minireto 3) =====

// Reemplaza el ciclo de totalVendido: reduce acumula el valor de cada venta
function totalVendidoM(ventas) {
  return ventas.reduce((acum, venta) => acum + valorVenta(venta), 0);
}

// Reemplaza el ciclo de unidadesVendidas: reduce acumula las cantidades
function unidadesVendidasM(ventas) {
  return ventas.reduce((acum, venta) => acum + venta.cantidad, 0);
}

// Reemplaza el ciclo de ventasPorCiudad: filter -> map -> reduce
function ventasPorCiudadM(ventas, ciudad) {
  const buscada = normalizar(ciudad);
  return ventas
    .filter(venta => normalizar(venta.ciudad) === buscada)
    .map(venta => valorVenta(venta))
    .reduce((acum, valor) => acum + valor, 0);
}

// Deja un texto sin espacios sobrantes y con cada palabra capitalizada
// "  bogotá " -> "Bogotá"
function titulo(texto) {
  return texto
    .trim()
    .toLowerCase()
    .split(" ")
    .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(" ");
}

// Agrupa por ciudad y suma el valor de cada venta
function totalPorCiudad(ventas) {
  return ventas.reduce((grupos, venta) => {
    const ciudad = titulo(venta.ciudad);
    grupos[ciudad] = (grupos[ciudad] || 0) + valorVenta(venta);
    return grupos;
  }, {});
}

// Agrupa por producto y suma las unidades vendidas
function unidadesPorProducto(ventas) {
  return ventas.reduce((grupos, venta) => {
    grupos[venta.producto] = (grupos[venta.producto] || 0) + venta.cantidad;
    return grupos;
  }, {});
}

// Los k productos que más dinero generaron, de mayor a menor
function topProductosPorValor(ventas, k) {
  // 1) Agrupo: total de dinero por producto
  const valores = ventas.reduce((grupos, venta) => {
    grupos[venta.producto] = (grupos[venta.producto] || 0) + valorVenta(venta);
    return grupos;
  }, {});

  // 2) Convierto a arreglo nuevo, ordeno y recorto
  return Object.entries(valores)
    .map(([producto, total]) => ({ producto, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, k);
}

// Resumen de un día: filtra las ventas de esa fecha y reutiliza los indicadores
function ventasDelDia(ventas, fecha) {
  const dia = String(fecha).trim();
  const delDia = ventas.filter(venta => venta.fecha === dia);
  return {
    fecha: dia,
    numeroVentas: delDia.filter(venta => venta.cantidad > 0).length,
    unidades: unidadesVendidasM(delDia),
    total: totalVendidoM(delDia),
    ticketPromedio: ticketPromedio(delDia),
  };
}

// ===== Versiones instrumentadas (día 2): cuentan sus operaciones =====

// Cuenta: 1 por cada elemento visitado
function totalVendidoContado(ventas, contador) {
  let total = 0;
  for (const venta of ventas) {
    contador.operaciones++;                 // visito un elemento
    total = total + valorVenta(venta);
  }
  return total;
}

// Cuenta: 1 por elemento visitado + 1 por la comparación mayor === null
// + 1 por la comparación de valores (esta solo desde la segunda venta)
function ventaMayorContada(ventas, contador) {
  let mayor = null;
  for (const venta of ventas) {
    contador.operaciones++;                 // visito un elemento
    contador.operaciones++;                 // comparación: mayor === null
    if (mayor === null) {
      mayor = venta;
    } else {
      contador.operaciones++;               // comparación: valorVenta(venta) > valorVenta(mayor)
      if (valorVenta(venta) > valorVenta(mayor)) {
        mayor = venta;
      }
    }
  }
  return mayor;
}

// Cuenta: 1 por elemento visitado + 1 por la búsqueda de la clave en el diccionario
function totalPorCiudadContado(ventas, contador) {
  const grupos = {};
  for (const venta of ventas) {
    contador.operaciones++;                 // visito un elemento
    const ciudad = titulo(venta.ciudad);
    contador.operaciones++;                 // busco la clave en el diccionario (comparación)
    grupos[ciudad] = (grupos[ciudad] || 0) + valorVenta(venta);
  }
  return grupos;
}

// Paso 5: complejidad constante (no recorre nada)
function primeraVenta(ventas, contador) {
  contador.operaciones++;                   // un solo acceso a la posición 0
  return ventas.length > 0 ? ventas[0] : null;
}

// Función del compañero de Nodo Digital (se deja tal cual para diagnosticarla)
function clientesRecurrentes(ventas) {
  const recurrentes = [];
  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      if (ventas[i].cliente === ventas[j].cliente &&
          !recurrentes.includes(ventas[i].cliente)) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }
  return recurrentes;
}

// Versión de una pasada: un solo ciclo, sin arreglos intermedios
function totalCiudadUnaPasada(ventas, ciudad) {
  const buscada = normalizar(ciudad);
  let total = 0;
  for (const venta of ventas) {
    if (normalizar(venta.ciudad) === buscada) {
      total = total + valorVenta(venta);
    }
  }
  return total;
}

// ===== Día 3, minireto 1: optimización de clientes recurrentes =====

// Con dos Set: uno de clientes ya vistos y otro de recurrentes
function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();
  for (const venta of ventas) {
    if (vistos.has(venta.cliente)) {
      recurrentes.add(venta.cliente);  // ya lo habíamos visto: es recurrente
    } else {
      vistos.add(venta.cliente);       // primera vez que lo vemos
    }
  }
  return [...recurrentes];
}

// Con un Map: cliente -> cantidad de compras
function comprasPorCliente(ventas) {
  const compras = new Map();
  for (const venta of ventas) {
    compras.set(venta.cliente, (compras.get(venta.cliente) || 0) + 1);
  }
  return compras;
}

// Los recurrentes salen del Map: los que tienen más de 1 compra
function clientesRecurrentesMap(ventas) {
  const recurrentes = [];
  for (const [cliente, cantidad] of comprasPorCliente(ventas)) {
    if (cantidad > 1) {
      recurrentes.push(cliente);
    }
  }
  return recurrentes;
}

// ===== Día 3, entrega v1.0: funciones nuevas del reporte final =====

// Suma días a una fecha "AAAA-MM-DD" y devuelve otra fecha "AAAA-MM-DD"
function sumarDias(fecha, dias) {
  const d = new Date(fecha + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

// Lunes de la semana de una fecha: "2026-09-03" -> "2026-08-31"
function inicioSemana(fecha) {
  const dia = new Date(fecha + "T00:00:00Z").getUTCDay(); // 0 = domingo ... 6 = sábado
  return sumarDias(fecha, -((dia + 6) % 7));
}

// Producto con más unidades en cada ciudad. Una pasada agrupando en Maps.
// Los máximos se buscan sobre los grupos (ciudad y producto), no sobre las ventas.
function productoEstrellaPorCiudad(ventas) {
  const porCiudad = new Map(); // ciudad -> (producto -> unidades)
  for (const venta of ventas) {
    const ciudad = titulo(venta.ciudad);
    if (!porCiudad.has(ciudad)) {
      porCiudad.set(ciudad, new Map());
    }
    const productos = porCiudad.get(ciudad);
    productos.set(venta.producto, (productos.get(venta.producto) || 0) + venta.cantidad);
  }

  const resultado = [];
  for (const [ciudad, productos] of porCiudad) {
    let estrella = null;
    for (const [producto, unidades] of productos) {
      if (
        estrella === null ||
        unidades > estrella.unidades ||
        (unidades === estrella.unidades && producto < estrella.producto)
      ) {
        estrella = { producto, unidades };
      }
    }
    resultado.push({ ciudad, producto: estrella.producto, unidades: estrella.unidades });
  }
  return resultado;
}

// Pareja de productos que más clientes distintos compraron.
// Los ciclos internos recorren los productos de UN cliente (como máximo p = 5), no las n ventas.
function comboRegaloSugerido(ventas) {
  const productosPorCliente = new Map(); // cliente -> Set de productos
  for (const venta of ventas) {
    if (!productosPorCliente.has(venta.cliente)) {
      productosPorCliente.set(venta.cliente, new Set());
    }
    productosPorCliente.get(venta.cliente).add(venta.producto);
  }

  const parejas = new Map(); // "producto A + producto B" -> clientes que compraron ambos
  for (const productos of productosPorCliente.values()) {
    const lista = [...productos].sort();
    for (let i = 0; i < lista.length; i++) {
      for (let j = i + 1; j < lista.length; j++) {
        const clave = lista[i] + " + " + lista[j];
        parejas.set(clave, (parejas.get(clave) || 0) + 1);
      }
    }
  }

  let mejor = null;
  for (const [combo, clientes] of parejas) {
    if (mejor === null || clientes > mejor.clientes || (clientes === mejor.clientes && combo < mejor.combo)) {
      mejor = { combo, clientes };
    }
  }
  return mejor; // null si ningún cliente compró dos productos distintos
}

// Cliente recurrente (2 o más compras) que más dinero ha gastado
function clienteParaCupon(ventas) {
  const clientes = new Map(); // cliente -> { compras, gasto }
  for (const venta of ventas) {
    const dato = clientes.get(venta.cliente) || { compras: 0, gasto: 0 };
    dato.compras += 1;
    dato.gasto += valorVenta(venta);
    clientes.set(venta.cliente, dato);
  }

  let elegido = null;
  for (const [cliente, dato] of clientes) {
    if (dato.compras < 2) continue;
    if (
      elegido === null ||
      dato.gasto > elegido.gasto ||
      (dato.gasto === elegido.gasto && cliente < elegido.cliente)
    ) {
      elegido = { cliente, compras: dato.compras, gasto: dato.gasto };
    }
  }
  return elegido; // null si no hay clientes recurrentes
}

// Semana (lunes a domingo) con más ventas. Guarda en caché la semana de cada fecha
// para no convertir la misma fecha miles de veces.
function mejorSemana(ventas) {
  const totales = new Map(); // inicio de semana -> total vendido
  const cache = new Map();   // fecha -> inicio de semana
  for (const venta of ventas) {
    let semana = cache.get(venta.fecha);
    if (semana === undefined) {
      semana = inicioSemana(venta.fecha);
      cache.set(venta.fecha, semana);
    }
    totales.set(semana, (totales.get(semana) || 0) + valorVenta(venta));
  }

  let mejor = null;
  for (const [semana, total] of totales) {
    if (mejor === null || total > mejor.total || (total === mejor.total && semana < mejor.inicio)) {
      mejor = { inicio: semana, total };
    }
  }
  if (mejor === null) return null;
  return { inicio: mejor.inicio, fin: sumarDias(mejor.inicio, 6), total: mejor.total };
}

module.exports = {
  valorVenta,
  normalizar,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
  totalVendidoM,
  unidadesVendidasM,
  ventasPorCiudadM,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia,
  totalVendidoContado,
  ventaMayorContada,
  totalPorCiudadContado,
  primeraVenta,
  clientesRecurrentes,
  totalCiudadUnaPasada,
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap,
  productoEstrellaPorCiudad,
  comboRegaloSugerido,
  clienteParaCupon,
  mejorSemana,
};