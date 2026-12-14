// ============================================================
// CAFE ORIGEN - v0.2: CONTEO DE OPERACIONES (PSeInt)
// Mide cuantas operaciones hace cada algoritmo cuando crece n.
//
// REGLA DE CONTEO (la misma de la bitacora):
//   +1 cada vez que se visita un elemento del arreglo
//   +1 cada comparacion (incluida la busqueda en una lista)
// En RecurrentesOriginal solo se cuentan comparaciones:
//   las del ciclo doble (cliente[i] = cliente[j]) y las de la
//   busqueda dentro de la lista de recurrentes (el "includes").
//
// DATOS: se generan con una formula (no al azar) para que los
// resultados sean siempre los mismos y se puedan comparar.
// ============================================================
Algoritmo OperacionesV02
	Definir t, n, i, opsA, opsB, opsC, opsD, opsR, cuantos Como Entero;
	Definir r, formula Como Real;
	Dimension tam[5], opsPrevias[5];
	Definir tam, opsPrevias Como Entero;
	Dimension cli[100000], ciu[100000], prod[100000], cant[100000], prec[100000], rec[100000], salida[10];
	Definir cli, ciu, prod, cant, prec, rec Como Entero;
	Definir salida Como Real;
	
	// ---------- TABLA 1: algoritmos lineales
	Escribir "TABLA 1 - Operaciones realizadas por cada algoritmo";
	Escribir "n | totalVendido | ventaMayor | totalPorCiudad | primeraVenta";
	tam[1] <- 100;  tam[2] <- 1000;  tam[3] <- 10000;  tam[4] <- 100000;
	Para t <- 1 Hasta 4 Con Paso 1 Hacer
		n <- tam[t];
		GenerarDatos(n, cli, ciu, prod, cant, prec);
		opsA <- 0;  opsB <- 0;  opsC <- 0;  opsD <- 0;
		r <- CalcTotalVendido(n, cant, prec, opsA);
		i <- VentaMayorAntes(n, cant, prec, opsB);
		TotalCiudadAntes(n, ciu, cant, prec, salida, opsC);
		i <- PrimeraVenta(n, opsD);
		Escribir n, " | ", opsA, " | ", opsB, " | ", opsC, " | ", opsD;
	FinPara
	
	// ---------- TABLA 2: clientes recurrentes con ciclos anidados (version original)
	Escribir "";
	Escribir "TABLA 2 - clientesRecurrentes original (ciclos anidados + busqueda en lista)";
	Escribir "n | comparaciones del ciclo doble n(n-1)/2 | operaciones totales | recurrentes | veces mas que la fila anterior";
	tam[1] <- 100;  tam[2] <- 500;  tam[3] <- 1000;  tam[4] <- 2000;  tam[5] <- 4000;
	Para t <- 1 Hasta 5 Con Paso 1 Hacer
		n <- tam[t];
		GenerarDatos(n, cli, ciu, prod, cant, prec);
		opsR <- 0;
		cuantos <- RecurrentesOriginal(n, cli, rec, opsR);
		formula <- n * (n - 1) / 2;
		opsPrevias[t] <- opsR;
		Si t = 1 Entonces
			Escribir n, " | ", formula, " | ", opsR, " | ", cuantos, " | -";
		SiNo
			Escribir n, " | ", formula, " | ", opsR, " | ", cuantos, " | ", redon(opsR / opsPrevias[t - 1] * 100) / 100;
		FinSi
	FinPara
	
	Escribir "";
	Escribir "CLASIFICACION";
	Escribir "totalVendido ........ O(n)   (1 visita por venta)";
	Escribir "ventaMayor .......... O(n)   (3n - 1 operaciones)";
	Escribir "totalPorCiudad ...... O(n)   (cada venta busca su ciudad entre g ciudades; g es pequeno y fijo)";
	Escribir "primeraVenta ........ O(1)   (siempre 1 operacion)";
	Escribir "clientesRecurrentes . O(n^2) (n(n-1)/2 comparaciones, mas el costo oculto de la busqueda en la lista)";
FinAlgoritmo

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
