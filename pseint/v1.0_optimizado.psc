// ============================================================
// CAFE ORIGEN - v1.0: ALGORITMOS OPTIMIZADOS Y COMPARACION (PSeInt)
// Compara ANTES (v0.2) y DESPUES (v1.0) con la misma regla de conteo:
//   +1 por cada elemento visitado, +1 por cada comparacion.
//
// Optimizaciones:
//  1) clientesRecurrentes: de O(n^2) a O(n). Se usa una "libreta"
//     (arreglo con una casilla por cliente que cuenta sus compras).
//     Cada venta se mira UNA sola vez y no hay busqueda en lista.
//  2) totalPorCiudad: la ciudad se usa como indice del arreglo
//     (acceso directo) en vez de buscarla en una lista. Sigue siendo
//     O(n) pero ya no depende de cuantas ciudades haya.
//  3) ventaMayor: se empieza con la primera venta como mayor, asi se
//     elimina la comparacion "mayor = 0" de cada vuelta. 3n-1 -> 2n-1.
// ============================================================
Algoritmo ComparacionV10
	Definir t, n, i, maxC, cuantosA, cuantosB, mayorA, mayorB, k Como Entero;
	Definir opsMA, opsMB, opsCA, opsCB, opsRA, opsRB Como Entero;
	Definir sumaA, sumaB Como Real;
	Definir iguales Como Logico;
	Dimension tam[4];
	Definir tam Como Entero;
	Dimension cli[100000], ciu[100000], prod[100000], cant[100000], prec[100000], recA[100000], recB[100000];
	Definir cli, ciu, prod, cant, prec, recA, recB Como Entero;
	Dimension salidaA[10], salidaB[10];
	Definir salidaA, salidaB Como Real;
	
	Escribir "COMPARACION DE OPERACIONES: ANTES (v0.2) CONTRA DESPUES (v1.0)";
	Escribir "";
	Escribir "n | ventaMayor antes | despues | totalPorCiudad antes | despues | clientesRecurrentes antes | despues | mejora recurrentes | verificacion";
	tam[1] <- 100;  tam[2] <- 500;  tam[3] <- 1000;  tam[4] <- 2000;
	Para t <- 1 Hasta 4 Con Paso 1 Hacer
		n <- tam[t];
		maxC <- trunc(n / 3);
		Si maxC < 1 Entonces
			maxC <- 1;
		FinSi
		GenerarDatos(n, cli, ciu, prod, cant, prec);
		opsMA <- 0;  opsMB <- 0;  opsCA <- 0;  opsCB <- 0;  opsRA <- 0;  opsRB <- 0;
		
		mayorA <- VentaMayorAntes(n, cant, prec, opsMA);
		mayorB <- VentaMayorDespues(n, cant, prec, opsMB);
		TotalCiudadAntes(n, ciu, cant, prec, salidaA, opsCA);
		TotalCiudadDespues(n, ciu, cant, prec, salidaB, opsCB);
		cuantosA <- RecurrentesOriginal(n, cli, recA, opsRA);
		cuantosB <- RecurrentesLibreta(n, maxC, cli, recB, opsRB);
		
		// Verificacion: mismos resultados (los recurrentes se comparan como
		// conjunto: misma cantidad y misma suma de codigos, porque el orden cambia)
		iguales <- Verdadero;
		Si mayorA <> mayorB Entonces
			iguales <- Falso;
		FinSi
		Para k <- 1 Hasta 4 Con Paso 1 Hacer
			Si salidaA[k] <> salidaB[k] Entonces
				iguales <- Falso;
			FinSi
		FinPara
		sumaA <- 0;
		Para k <- 1 Hasta cuantosA Con Paso 1 Hacer
			sumaA <- sumaA + recA[k];
		FinPara
		sumaB <- 0;
		Para k <- 1 Hasta cuantosB Con Paso 1 Hacer
			sumaB <- sumaB + recB[k];
		FinPara
		Si cuantosA <> cuantosB O sumaA <> sumaB Entonces
			iguales <- Falso;
		FinSi
		
		Escribir n, " | ", opsMA, " | ", opsMB, " | ", opsCA, " | ", opsCB, " | ", opsRA, " | ", opsRB, " | x", redon(opsRA / opsRB * 10) / 10, " | ", ResultadoTexto(iguales);
	FinPara
	
	// ---------- Solo la version optimizada con n grandes
	// (la original con 10.000 ya haria unos 50 millones de comparaciones, y con 100.000 unos 5.000 millones)
	Escribir "";
	Escribir "VERSION OPTIMIZADA CON N GRANDES (la original se estima con n(n-1)/2 comparaciones)";
	Escribir "n | operaciones optimizada | comparaciones minimas de la original";
	tam[1] <- 10000;  tam[2] <- 100000;
	Para t <- 1 Hasta 2 Con Paso 1 Hacer
		n <- tam[t];
		maxC <- trunc(n / 3);
		GenerarDatos(n, cli, ciu, prod, cant, prec);
		opsRB <- 0;
		cuantosB <- RecurrentesLibreta(n, maxC, cli, recB, opsRB);
		Escribir n, " | ", opsRB, " | ", n * (n - 1) / 2;
	FinPara
FinAlgoritmo

// Convierte un valor logico en texto para imprimirlo
SubProceso texto <- ResultadoTexto(valor)
	Definir texto Como Caracter;
	Si valor Entonces
		texto <- "OK";
	SiNo
		texto <- "DIFERENTE";
	FinSi
FinSubProceso

// ---------------------------------------------------------------
// Datos deterministas: n ventas con la misma estructura del Dia 1
// ---------------------------------------------------------------
SubProceso GenerarDatos(n, cli, ciu, prod, cant, prec)
	Definir i, maxC, codigo Como Entero;
	maxC <- trunc(n / 3);
	Si maxC < 1 Entonces
		maxC <- 1;
	FinSi
	Para i <- 1 Hasta n Con Paso 1 Hacer
		cli[i] <- ((i * 7) MOD maxC) + 1;     // cliente 1 .. n/3
		ciu[i] <- (i MOD 4) + 1;              // ciudad 1 .. 4
		codigo <- ((i * 3) MOD 5) + 1;        // producto 1 .. 5
		prod[i] <- codigo;
		cant[i] <- (i MOD 5) + 1;             // cantidad 1 .. 5
		Segun codigo Hacer
			1:
				prec[i] <- 42000;
			2:
				prec[i] <- 26000;
			3:
				prec[i] <- 45000;
			4:
				prec[i] <- 95000;
			5:
				prec[i] <- 120000;
		FinSegun
	FinPara
FinSubProceso

// ---------------------------------------------------------------
// ALGORITMOS ORIGINALES (con contador de operaciones)
// ---------------------------------------------------------------

// Acumulador: 1 operacion por venta visitada  ->  n
SubProceso total <- CalcTotalVendido(n, cant, prec, ops Por Referencia)
	Definir i Como Entero;
	Definir total Como Real;
	total <- 0;
	Para i <- 1 Hasta n Con Paso 1 Hacer
		ops <- ops + 1;                        // visito una venta
		total <- total + cant[i] * prec[i];
	FinPara
FinSubProceso

// Maximo: visita + comparacion "mayor = 0" en cada vuelta,
// + comparacion de valores desde la segunda venta  ->  3n - 1
SubProceso m <- VentaMayorAntes(n, cant, prec, ops Por Referencia)
	Definir i, m Como Entero;
	Definir mv, v Como Real;
	m <- 0;                                    // 0 = aun no he visto ninguna venta
	mv <- 0;
	Para i <- 1 Hasta n Con Paso 1 Hacer
		ops <- ops + 1;                        // visito una venta
		ops <- ops + 1;                        // comparacion: m = 0
		Si m = 0 Entonces
			m <- i;
			mv <- cant[i] * prec[i];
		SiNo
			ops <- ops + 1;                    // comparacion de valores
			v <- cant[i] * prec[i];
			Si v > mv Entonces
				m <- i;
				mv <- v;
			FinSi
		FinSi
	FinPara
FinSubProceso

// Total por ciudad: por cada venta se BUSCA su ciudad en la lista de
// ciudades ya vistas (busqueda lineal sobre g ciudades, g = 4)
SubProceso TotalCiudadAntes(n, ciu, cant, prec, salida, ops Por Referencia)
	Definir i, k, p, numListadas Como Entero;
	Dimension lista[10], acum[10];
	Definir lista Como Entero;
	Definir acum Como Real;
	Para k <- 1 Hasta 10 Con Paso 1 Hacer
		salida[k] <- 0;
	FinPara
	numListadas <- 0;
	Para i <- 1 Hasta n Con Paso 1 Hacer
		ops <- ops + 1;                        // visito una venta
		p <- 0;
		k <- 1;
		Mientras k <= numListadas Y p = 0 Hacer
			ops <- ops + 1;                    // comparo con una ciudad de la lista
			Si lista[k] = ciu[i] Entonces
				p <- k;
			FinSi
			k <- k + 1;
		FinMientras
		Si p = 0 Entonces
			numListadas <- numListadas + 1;
			lista[numListadas] <- ciu[i];
			acum[numListadas] <- 0;
			p <- numListadas;
		FinSi
		acum[p] <- acum[p] + cant[i] * prec[i];
	FinPara
	Para k <- 1 Hasta numListadas Con Paso 1 Hacer
		salida[lista[k]] <- acum[k];
	FinPara
FinSubProceso

// Constante: acceso directo a la posicion 1  ->  1
SubProceso p <- PrimeraVenta(n, ops Por Referencia)
	Definir p Como Entero;
	ops <- ops + 1;
	Si n > 0 Entonces
		p <- 1;
	SiNo
		p <- 0;
	FinSi
FinSubProceso

// Clientes recurrentes (version original): cada venta se compara con
// TODAS las que vienen despues, y cada vez que hay coincidencia se
// busca el cliente en la lista de recurrentes (costo oculto).
SubProceso cuantos <- RecurrentesOriginal(n, cli, rec, ops Por Referencia)
	Definir cuantos, i, j, k Como Entero;
	Definir esta Como Logico;
	cuantos <- 0;
	Para i <- 1 Hasta n - 1 Con Paso 1 Hacer
		Para j <- i + 1 Hasta n Con Paso 1 Hacer
			ops <- ops + 1;                    // comparo cliente[i] con cliente[j]
			Si cli[i] = cli[j] Entonces
				esta <- Falso;
				k <- 1;
				Mientras k <= cuantos Y NO esta Hacer
					ops <- ops + 1;            // comparo con un recurrente ya anotado
					Si rec[k] = cli[i] Entonces
						esta <- Verdadero;
					FinSi
					k <- k + 1;
				FinMientras
				Si NO esta Entonces
					cuantos <- cuantos + 1;
					rec[cuantos] <- cli[i];
				FinSi
			FinSi
		FinPara
	FinPara
FinSubProceso

// ---------------------------------------------------------------
// ALGORITMOS OPTIMIZADOS (v1.0)
// ---------------------------------------------------------------

// Maximo sin la comparacion "mayor = 0": parte de la primera venta  ->  2n - 1
SubProceso m <- VentaMayorDespues(n, cant, prec, ops Por Referencia)
	Definir i, m Como Entero;
	Definir mv, v Como Real;
	m <- 1;
	mv <- cant[1] * prec[1];
	ops <- ops + 1;                            // tomo la primera venta como mayor
	Para i <- 2 Hasta n Con Paso 1 Hacer
		ops <- ops + 1;                        // visito una venta
		ops <- ops + 1;                        // comparacion de valores
		v <- cant[i] * prec[i];
		Si v > mv Entonces
			m <- i;
			mv <- v;
		FinSi
	FinPara
FinSubProceso

// Total por ciudad con acceso directo: salida[codigo de ciudad]  ->  2n
SubProceso TotalCiudadDespues(n, ciu, cant, prec, salida, ops Por Referencia)
	Definir i, k Como Entero;
	Para k <- 1 Hasta 10 Con Paso 1 Hacer
		salida[k] <- 0;
	FinPara
	Para i <- 1 Hasta n Con Paso 1 Hacer
		ops <- ops + 1;                        // visito una venta
		ops <- ops + 1;                        // acceso directo al total de su ciudad
		salida[ciu[i]] <- salida[ciu[i]] + cant[i] * prec[i];
	FinPara
FinSubProceso

// Clientes recurrentes con una libreta: libreta[cliente] = compras del cliente.
// Cada venta se mira una vez. Cuando un cliente llega a 2 compras se anota
// (una sola vez, sin buscar en la lista). maxC = codigo de cliente mas alto.
// Operaciones: maxC (preparar la libreta) + 2n  ->  O(n)
// Memoria extra: O(c), a cambio de pasar de O(n^2) a O(n).
SubProceso cuantos <- RecurrentesLibreta(n, maxC, cli, rec, ops Por Referencia)
	Definir cuantos, i, c Como Entero;
	Dimension libreta[maxC];
	Definir libreta Como Entero;
	cuantos <- 0;
	Para c <- 1 Hasta maxC Con Paso 1 Hacer
		libreta[c] <- 0;
		ops <- ops + 1;                        // preparo una casilla de la libreta
	FinPara
	Para i <- 1 Hasta n Con Paso 1 Hacer
		ops <- ops + 1;                        // visito una venta
		libreta[cli[i]] <- libreta[cli[i]] + 1;
		ops <- ops + 1;                        // consulto la libreta
		Si libreta[cli[i]] = 2 Entonces
			cuantos <- cuantos + 1;
			rec[cuantos] <- cli[i];
		FinSi
	FinPara
FinSubProceso
