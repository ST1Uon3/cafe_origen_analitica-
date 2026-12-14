// ============================================================
// CAFE ORIGEN - REPORTE DE VENTAS v0.1 (PSeInt)
// Indicadores, totales por ciudad y ranking de productos.
// Datos: las 12 ventas originales del Dia 1, SIN corregirlas
// (la limpieza se hace al calcular, igual que en la version JS).
// Nota: los textos van sin tildes (Narino, Medellin) para evitar
// problemas de codificacion; no cambia ningun resultado.
// ============================================================
Algoritmo ReporteV01
	Definir n, i, j, pos, validas, numCiudades, numProductos, idMayor, auxEntero Como Entero;
	Definir totalGeneral, unidades, valor, valorMayor, ticket, auxReal Como Real;
	Definir clave, auxTexto Como Caracter;
	
	n <- 12;
	Dimension id[12], fecha[12], cliente[12], producto[12], ciudad[12], cantidad[12], precio[12];
	Definir id, cantidad, precio Como Entero;
	Definir fecha, cliente, producto, ciudad Como Caracter;
	
	// Grupos (como mucho hay 12 ciudades o productos distintos)
	Dimension clavesCiudad[12], nombresCiudad[12], totalesCiudad[12];
	Dimension clavesProducto[12], nombresProducto[12], unidadesProducto[12];
	Definir clavesCiudad, nombresCiudad, clavesProducto, nombresProducto Como Caracter;
	Definir totalesCiudad Como Real;
	Definir unidadesProducto Como Entero;
	
	// ---------- Carga de datos (id, fecha, cliente, producto, ciudad, cantidad, precio)
	id[1] <- 1;   fecha[1] <- "2026-09-01";  cliente[1] <- "C01";  producto[1] <- "Origen Huila 500 g";   ciudad[1] <- "Medellin";  cantidad[1] <- 2;  precio[1] <- 42000;
	id[2] <- 2;   fecha[2] <- "2026-09-01";  cliente[2] <- "C02";  producto[2] <- "Origen Narino 250 g";  ciudad[2] <- "Bogota";    cantidad[2] <- 1;  precio[2] <- 26000;
	id[3] <- 3;   fecha[3] <- "2026-09-02";  cliente[3] <- "C03";  producto[3] <- "Prensa francesa";      ciudad[3] <- "Cali";      cantidad[3] <- 1;  precio[3] <- 95000;
	id[4] <- 4;   fecha[4] <- "2026-09-02";  cliente[4] <- "C01";  producto[4] <- "Origen Huila 500 g";   ciudad[4] <- "Medellin";  cantidad[4] <- 1;  precio[4] <- 42000;
	id[5] <- 5;   fecha[5] <- "2026-09-03";  cliente[5] <- "C04";  producto[5] <- "Origen Sierra 500 g";  ciudad[5] <- "medellin";  cantidad[5] <- 3;  precio[5] <- 45000;
	id[6] <- 6;   fecha[6] <- "2026-09-03";  cliente[6] <- "C05";  producto[6] <- "Origen Narino 250 g";  ciudad[6] <- "Bogota";    cantidad[6] <- 2;  precio[6] <- 26000;
	id[7] <- 7;   fecha[7] <- "2026-09-04";  cliente[7] <- "C02";  producto[7] <- "Molino manual";        ciudad[7] <- "Bogota";    cantidad[7] <- 1;  precio[7] <- 120000;
	id[8] <- 8;   fecha[8] <- "2026-09-04";  cliente[8] <- "C06";  producto[8] <- "Origen Huila 500 g";   ciudad[8] <- "Cali";      cantidad[8] <- 0;  precio[8] <- 42000;
	id[9] <- 9;   fecha[9] <- "2026-09-05";  cliente[9] <- "C03";  producto[9] <- "Origen Sierra 500 g";  ciudad[9] <- "Cali";      cantidad[9] <- 2;  precio[9] <- 45000;
	id[10] <- 10; fecha[10] <- "2026-09-05"; cliente[10] <- "C07"; producto[10] <- "Origen Huila 500 g";  ciudad[10] <- "Pereira";   cantidad[10] <- 4; precio[10] <- 42000;
	id[11] <- 11; fecha[11] <- "2026-09-06"; cliente[11] <- "C01"; producto[11] <- "Prensa francesa";     ciudad[11] <- "Medellin"; cantidad[11] <- 1; precio[11] <- 95000;
	id[12] <- 12; fecha[12] <- "2026-09-06"; cliente[12] <- "C08"; producto[12] <- "Origen Narino 250 g"; ciudad[12] <- "Bogota";    cantidad[12] <- 3; precio[12] <- 26000;
	
	// ---------- 1. Indicadores generales (un solo recorrido)
	totalGeneral <- 0;
	unidades <- 0;
	validas <- 0;
	idMayor <- 0;          // 0 = todavia no he visto ninguna venta
	valorMayor <- 0;
	Para i <- 1 Hasta n Con Paso 1 Hacer
		valor <- cantidad[i] * precio[i];          // el precio es unitario
		totalGeneral <- totalGeneral + valor;
		unidades <- unidades + cantidad[i];
		Si cantidad[i] > 0 Entonces
			validas <- validas + 1;                // las ventas con cantidad 0 no son validas
		FinSi
		Si idMayor = 0 O valor > valorMayor Entonces
			idMayor <- i;
			valorMayor <- valor;
		FinSi
	FinPara
	
	// Ticket promedio: solo ventas validas. Una venta con cantidad 0 suma 0,
	// asi que totalGeneral ya es el total de las validas.
	Si validas = 0 Entonces
		ticket <- 0;                               // evita dividir entre cero
	SiNo
		ticket <- totalGeneral / validas;
	FinSi
	
	// ---------- 2. Total por ciudad (agrupa ignorando mayusculas)
	numCiudades <- 0;
	Para i <- 1 Hasta n Con Paso 1 Hacer
		clave <- Minusculas(ciudad[i]);
		pos <- 0;
		j <- 1;
		Mientras j <= numCiudades Y pos = 0 Hacer
			Si clavesCiudad[j] = clave Entonces
				pos <- j;
			FinSi
			j <- j + 1;
		FinMientras
		Si pos = 0 Entonces
			numCiudades <- numCiudades + 1;
			clavesCiudad[numCiudades] <- clave;
			nombresCiudad[numCiudades] <- Mayusculas(ciudad[i]);
			totalesCiudad[numCiudades] <- 0;
			pos <- numCiudades;
		FinSi
		totalesCiudad[pos] <- totalesCiudad[pos] + cantidad[i] * precio[i];
	FinPara
	
	// ---------- 3. Unidades por producto y ranking (de mayor a menor)
	numProductos <- 0;
	Para i <- 1 Hasta n Con Paso 1 Hacer
		clave <- Minusculas(producto[i]);
		pos <- 0;
		j <- 1;
		Mientras j <= numProductos Y pos = 0 Hacer
			Si clavesProducto[j] = clave Entonces
				pos <- j;
			FinSi
			j <- j + 1;
		FinMientras
		Si pos = 0 Entonces
			numProductos <- numProductos + 1;
			clavesProducto[numProductos] <- clave;
			nombresProducto[numProductos] <- producto[i];
			unidadesProducto[numProductos] <- 0;
			pos <- numProductos;
		FinSi
		unidadesProducto[pos] <- unidadesProducto[pos] + cantidad[i];
	FinPara
	
	// Ordenamiento burbuja descendente. Si hay empate se respeta el orden de aparicion.
	Para i <- 1 Hasta numProductos - 1 Con Paso 1 Hacer
		Para j <- 1 Hasta numProductos - i Con Paso 1 Hacer
			Si unidadesProducto[j] < unidadesProducto[j + 1] Entonces
				auxEntero <- unidadesProducto[j];
				unidadesProducto[j] <- unidadesProducto[j + 1];
				unidadesProducto[j + 1] <- auxEntero;
				auxTexto <- nombresProducto[j];
				nombresProducto[j] <- nombresProducto[j + 1];
				nombresProducto[j + 1] <- auxTexto;
			FinSi
		FinPara
	FinPara
	
	// ---------- Reporte
	Escribir "==============================================";
	Escribir "  CAFE ORIGEN - REPORTE DE VENTAS v0.1";
	Escribir "==============================================";
	Escribir "";
	Escribir "RESUMEN GENERAL";
	Escribir "----------------------------------------------";
	Escribir "Total vendido:      $ ", totalGeneral;
	Escribir "Unidades vendidas:  ", unidades;
	Escribir "Ticket promedio:    $ ", redon(ticket * 100) / 100;
	Escribir "Ventas validas:     ", validas;
	Si idMayor > 0 Entonces
		Escribir "Venta mayor:        $ ", valorMayor;
		Escribir "  id ", id[idMayor], " - ", producto[idMayor], " - ", cliente[idMayor], " - ", Mayusculas(ciudad[idMayor]);
	FinSi
	Escribir "";
	Escribir "VENTAS POR CIUDAD";
	Escribir "----------------------------------------------";
	Para i <- 1 Hasta numCiudades Con Paso 1 Hacer
		Escribir nombresCiudad[i], ":  $ ", totalesCiudad[i];
	FinPara
	Escribir "";
	Escribir "UNIDADES POR PRODUCTO (RANKING)";
	Escribir "----------------------------------------------";
	Para i <- 1 Hasta numProductos Con Paso 1 Hacer
		Escribir i, ". ", nombresProducto[i], ":  ", unidadesProducto[i], " uds";
	FinPara
	Escribir "==============================================";
FinAlgoritmo
