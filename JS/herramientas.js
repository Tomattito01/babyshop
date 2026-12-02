/* =====================================================================
   HERRAMIENTAS.JS - BabyShop
   Herramientas: calculadoras de compra, talla, juguetes, cuotas y pañales.
   ===================================================================== */


/* =====================================================
   CONSTANTES
   ===================================================== */

// CONSTANTES: RUTA_FUENTES, CLAVE_CARRITO, CLAVE_USUARIO, MONTO_ENVIO_GRATIS, ANCHO…
const RUTA_FUENTES = "../FUENTES/";
const CLAVE_CARRITO = "babyshop_carrito";
const CLAVE_USUARIO = "babyshop_usuario";
const MONTO_ENVIO_GRATIS = 250;
const ANCHO_MENU_COMPACTO = 1000;


/* =====================================================
   FUNCIONES DE APOYO
   ===================================================== */

function leerDato(clave, valorPorDefecto) {
    try {
        const texto = localStorage.getItem(clave);
        if (texto === null) {
            return valorPorDefecto;
        }
        return JSON.parse(texto);
    } catch (error) {
        return valorPorDefecto;
    }
}

function formatearSoles(numero) {
    return "S/ " + numero.toLocaleString("es-PE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function leerCarrito() {
    return leerDato(CLAVE_CARRITO, null);
}

function contarProductos(carrito) {
    let total = 0;
    if (carrito === null) {
        return 0;
    }
    // FOR: i < carrito.length
    for (let i = 0; i < carrito.length; i++) {
        total += carrito[i].cantidad;
    }
    return total;
}


/* =====================================================
   TIPOGRAFÍA
   ===================================================== */

function cargarTipografia() {
    if (!("FontFace" in window)) {
        return;
    }
    // ARREGLO UNIDIMENSIONAL: pesos
    const pesos = ["400", "700", "800"];
    // ARREGLO UNIDIMENSIONAL: promesas
    const promesas = [];

    // FOREACH: pesos
    pesos.forEach(function (peso) {
        const fuente = new FontFace(
            "Nunito",
            "url(" + RUTA_FUENTES + "nunito-" + peso + ".woff2)",
            { weight: peso }
        );
        document.fonts.add(fuente);
        promesas.push(fuente.load());
    });

    Promise.all(promesas)
        .then(function () {
            document.body.classList.add("fuente-cargada");
        })
        .catch(function () {
            console.warn("No se pudo cargar la tipografía Nunito.");
        });
}


/* =====================================================
   MENÚ RESPONSIVO
   ===================================================== */

function esMenuCompacto() {
    // PROPIEDAD DE NAVEGACION: INNERWIDTH
    return window.innerWidth <= ANCHO_MENU_COMPACTO;
}

function alternarMenu() {
    const barra = document.getElementById("header");
    const icono = document.getElementById("icono-menu");

    // IF - ELSE (DOBLE): barra.classList.contains("menu-abierto")
    if (barra.classList.contains("menu-abierto")) {
        barra.classList.remove("menu-abierto");
        icono.innerHTML = "&#9776;";
        icono.setAttribute("aria-label", "Abrir menú");
        icono.setAttribute("aria-expanded", "false");
        cerrarSubmenus();
    } else {
        barra.classList.add("menu-abierto");
        icono.innerHTML = "&#10005;";
        icono.setAttribute("aria-label", "Cerrar menú");
        icono.setAttribute("aria-expanded", "true");
    }
}

function cerrarSubmenus() {
    const abiertos = document.querySelectorAll(".menu-item.menu-desplegable.abierto");
    // FOREACH: abiertos
    abiertos.forEach(function (item) {
        item.classList.remove("abierto");
    });
}

function iniciarMenuResponsivo() {
    const barra = document.getElementById("header");
    const icono = document.getElementById("icono-menu");
    if (barra === null || icono === null) {
        return;
    }

    icono.addEventListener("keydown", function (evento) {
        // IF (SIMPLE): evento.key === "Enter" || evento.key === " "
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            alternarMenu();
        }
    });

    const desplegables = document.querySelectorAll(".menu-item.menu-desplegable");
    // FOREACH: desplegables
    desplegables.forEach(function (item) {
        const enlace = item.firstElementChild;
        enlace.addEventListener("click", function (evento) {
            // IF (SIMPLE): esMenuCompacto() && !item.classList.contains…
            if (esMenuCompacto() && !item.classList.contains("abierto")) {
                evento.preventDefault();
                cerrarSubmenus();
                item.classList.add("abierto");
            }
        });
    });

    const opciones = document.querySelectorAll(".submenu-opcion");
    // FOREACH: opciones
    opciones.forEach(function (opcion) {
        opcion.addEventListener("click", function () {
            const desplegable = opcion.closest(".menu-item.menu-desplegable");
            desplegable.classList.add("recien-elegido");
            desplegable.addEventListener("mouseleave", function () {
                desplegable.classList.remove("recien-elegido");
            }, { once: true });
            opcion.blur();
            cerrarSubmenus();
            // IF (SIMPLE): barra.classList.contains("menu-abierto")
            if (barra.classList.contains("menu-abierto")) {
                alternarMenu();
            }
        });
    });

    window.addEventListener("hashchange", marcarPaginaActiva);

    document.addEventListener("click", function (evento) {
        // IF (SIMPLE): barra.classList.contains("menu-abierto") && …
        if (barra.classList.contains("menu-abierto") && !barra.contains(evento.target)) {
            alternarMenu();
        }
    });

    document.addEventListener("keydown", function (evento) {
        // IF (SIMPLE): evento.key === "Escape" && barra.classList.c…
        if (evento.key === "Escape" && barra.classList.contains("menu-abierto")) {
            alternarMenu();
        }
    });

    window.addEventListener("resize", function () {
        // IF (SIMPLE): !esMenuCompacto() && barra.classList.contain…
        if (!esMenuCompacto() && barra.classList.contains("menu-abierto")) {
            alternarMenu();
        }
    });
}


/* =====================================================
   PÁGINA ACTIVA EN EL MENÚ
   ===================================================== */

function obtenerPaginaActual() {
    // PROPIEDAD DE NAVEGACION: LOCATION.PATHNAME
    const partes = window.location.pathname.split("/");
    let pagina = partes[partes.length - 1];
    // IF (SIMPLE): pagina === ""
    if (pagina === "") {
        pagina = "index.html";
    }
    return decodeURIComponent(pagina);
}

function marcarPaginaActiva() {
    let paginaActual = obtenerPaginaActual();
    // IF (SIMPLE): paginaActual === "producto.html"
    if (paginaActual === "producto.html") {
        paginaActual = "productos.html";
    }
    // PROPIEDAD DE NAVEGACION: LOCATION.HASH
    const seccionActual = window.location.hash;
    const lista = document.querySelector(".menu-lista");
    if (lista === null) {
        return;
    }

    let porSeccion = null;
    let directo = null;
    let porSubmenu = null;

    let item = lista.firstElementChild;
    // WHILE: item !== null
    while (item !== null) {
        item.classList.remove("pagina-actual");
        const enlace = item.firstElementChild;
        const destino = enlace.getAttribute("href").split("#")[0];
        const submenu = enlace.nextElementSibling;

        // IF - ELSE (DOBLE): submenu === null
        if (submenu === null) {
            // IF ANIDADO (SIMPLE): destino === paginaActual && directo === null
            if (destino === paginaActual && directo === null) {
                directo = item;
            }
        } else {
            // FOR...OF: submenu.children
            for (const sub of submenu.children) {
                sub.classList.remove("actual");
                sub.removeAttribute("aria-current");
                const partes = sub.getAttribute("href").split("#");
                // IF ANIDADO (SIMPLE): partes[0] === paginaActual
                if (partes[0] === paginaActual) {
                    // IF ANIDADO - ELSE IF (MULTIPLE): seccionActual !== "" && "#" + partes[1] === …
                    if (seccionActual !== "" && "#" + partes[1] === seccionActual) {
                        porSeccion = { item: item, sub: sub };
                    } else if (partes.length === 1 && porSubmenu === null) {
                        porSubmenu = { item: item, sub: sub };
                    }
                }
            }
            // IF ANIDADO (SIMPLE): destino === paginaActual && porSubmenu === n…
            if (destino === paginaActual && porSubmenu === null && !item.querySelector("[href*='#']")) {
                porSubmenu = { item: item, sub: null };
            }
        }
        item = item.nextElementSibling;
    }

    let elegido = porSeccion;
    // IF (SIMPLE): elegido === null && directo !== null
    if (elegido === null && directo !== null) {
        elegido = { item: directo, sub: null };
    }
    // IF (SIMPLE): elegido === null
    if (elegido === null) {
        elegido = porSubmenu;
    }
    if (elegido === null) {
        return;
    }

    elegido.item.classList.add("pagina-actual");
    // IF (SIMPLE): elegido.sub !== null
    if (elegido.sub !== null) {
        elegido.sub.classList.add("actual");
        elegido.sub.setAttribute("aria-current", "page");
    }
}


/* =====================================================
   BOTÓN VOLVER ARRIBA
   ===================================================== */

function crearBotonArriba() {
    const boton = document.createElement("button");
    boton.className = "boton-arriba";
    boton.type = "button";
    boton.title = "Volver arriba";
    boton.setAttribute("aria-label", "Volver arriba");
    boton.textContent = "↑";
    document.body.appendChild(boton);

    window.addEventListener("scroll", function () {
        // PROPIEDAD DE NAVEGACION: SCROLLY + IF - ELSE (DOBLE): window.scrollY > 300
        if (window.scrollY > 300) {
            boton.classList.add("visible");
        } else {
            boton.classList.remove("visible");
        }
    });

    boton.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}


/* =====================================================
   CONTADOR DEL CARRITO
   ===================================================== */

function actualizarContadorCarrito() {
    const cantidad = contarProductos(leerCarrito());
    const enlaces = document.querySelectorAll(".menu-carrito, .boton-encabezado[href='carrito.html']");

    // FOREACH: enlaces
    enlaces.forEach(function (enlace) {
        let globo = enlace.querySelector(".globo-carrito");
        // IF (SIMPLE): globo === null
        if (globo === null) {
            globo = document.createElement("span");
            globo.className = "globo-carrito";
            enlace.appendChild(globo);
        }
        globo.textContent = cantidad;
        globo.style.display = cantidad > 0 ? "inline-block" : "none";
    });
}


/* =====================================================
   SALUDO AL USUARIO
   ===================================================== */

function mostrarSaludoUsuario() {
    const usuario = leerDato(CLAVE_USUARIO, null);
    if (usuario === null) {
        return;
    }

    const primerNombre = usuario.nombre.split(" ")[0].toUpperCase();
    const enlaces = document.querySelectorAll(".menu-enlace.desplegable-titulo");

    // FOREACH: enlaces
    enlaces.forEach(function (enlace) {
        // IF (SIMPLE): enlace.textContent.indexOf("MI CUENTA") !== …
        if (enlace.textContent.indexOf("MI CUENTA") !== -1) {
            enlace.innerHTML = "👤 HOLA, " + primerNombre + " &#9660;";
        }
    });
}


/* =====================================================
   DATOS DE LA TIENDA
   ===================================================== */

// CONSTANTE: IGV
const IGV = 0.18;


/* =====================================================
   CALCULADORA DE COMPRA
   ===================================================== */

function calcularCompra() {
    const precio    = Number(document.getElementById("calc-precio").value);
    const cantidad  = Number(document.getElementById("calc-cantidad").value);
    const descuento = Number(document.getElementById("calc-descuento").value);
    const distrito  = document.getElementById("calc-distrito").value;
    const esCliente = document.getElementById("calc-cliente").checked;
    const salida    = document.getElementById("resultado-compra");

    // IF (SIMPLE): isNaN(precio) || precio <= 0 || cantidad < 1…
    if (isNaN(precio) || precio <= 0 || cantidad < 1 || descuento < 0 || descuento > 100) {
        salida.innerHTML = "<p class='error'>⚠️ Revisa los datos: el precio debe ser mayor a 0, la cantidad mínima es 1 y el descuento va de 0 a 100.</p>";
        return;
    }

    const subtotal       = precio * cantidad;
    const montoDescuento = subtotal * descuento / 100;
    const conDescuento   = subtotal - montoDescuento;
    const baseImponible  = conDescuento / (1 + IGV);
    const montoIGV       = conDescuento - baseImponible;

    const envioGratis = (conDescuento >= MONTO_ENVIO_GRATIS && distrito === "hunter") ||
                        (esCliente && conDescuento >= 150);
    const fueraDeHunter = !(distrito === "hunter");

    let envio;
    // IF - ELSE IF - ELSE (MULTIPLE): envioGratis
    if (envioGratis) {
        envio = 0;
    } else if (fueraDeHunter && distrito === "otro") {
        envio = 25;
    } else if (fueraDeHunter) {
        envio = 15;
    } else {
        envio = 10;
    }

    const total = conDescuento + envio;

    salida.innerHTML =
        "<table class='tabla-resultado'>" +
        "<tr><td>Subtotal (" + precio.toFixed(2) + " × " + cantidad + ")</td><td>" + formatearSoles(subtotal) + "</td></tr>" +
        "<tr><td>Descuento (" + descuento + "%)</td><td>- " + formatearSoles(montoDescuento) + "</td></tr>" +
        "<tr><td>Base imponible (÷ 1.18)</td><td>" + formatearSoles(baseImponible) + "</td></tr>" +
        "<tr><td>IGV (18%)</td><td>" + formatearSoles(montoIGV) + "</td></tr>" +
        "<tr><td>Envío</td><td>" + (envio === 0 ? "¡Gratis! 🚚" : formatearSoles(envio)) + "</td></tr>" +
        "<tr class='total'><td>TOTAL</td><td>" + formatearSoles(total) + "</td></tr>" +
        "</table>";
}


/* =====================================================
   TALLA DE PAÑAL
   ===================================================== */

// ARREGLO BIDIMENSIONAL: tallas
const tallas = [

    ["RN",     0,    4.5,  10],
    ["P",      4.5,  7,    9],
    ["M",      7,    10,   8],
    ["G",      10,   12.5, 7],
    ["XG",     12.5, 15,   6],
    ["XXG",    15,   18,   5],
    ["XXXG",   18,   25,   5]
];

// ARREGLO UNIDIMENSIONAL: TITULOS_TALLAS
const TITULOS_TALLAS = ["Talla", "Desde (kg)", "Hasta (kg)", "Pañales al día"];

function dibujarTablaTallas() {
    const tabla = document.getElementById("tabla-tallas");
    let html = "<thead><tr>";

    // FOREACH: TITULOS_TALLAS
    TITULOS_TALLAS.forEach(function (titulo) {
        html += "<th>" + titulo + "</th>";
    });
    html += "</tr></thead><tbody>";

    // FOR: fila < tallas.length
    for (let fila = 0; fila < tallas.length; fila++) {
        html += "<tr id='fila-talla-" + fila + "'>";

        // FOR: columna < tallas[fila].length
        for (let columna = 0; columna < tallas[fila].length; columna++) {
            html += "<td>" + tallas[fila][columna] + "</td>";
        }
        html += "</tr>";
    }
    html += "</tbody>";
    tabla.innerHTML = html;
}

function buscarTalla() {
    const peso = parseFloat(document.getElementById("peso-bebe").value);
    const salida = document.getElementById("resultado-talla");

    // FOREACH: document.querySelectorAll("#tabla-…
    document.querySelectorAll("#tabla-tallas tr.resaltada").forEach(function (fila) {
        fila.classList.remove("resaltada");
    });

    // IF - ELSE IF (MULTIPLE): isNaN(peso) || peso <= 0
    if (isNaN(peso) || peso <= 0) {
        salida.innerHTML = "<p class='error'>⚠️ Escribe un peso válido en kilogramos.</p>";
        return;
    } else if (peso > 25) {
        salida.innerHTML = "<p>Con más de 25 kg te recomendamos <b>pañales tipo calzón</b> o de entrenamiento. 👖</p>";
        return;
    }

    let posicion = -1;
    // FOR: i < tallas.length
    for (let i = 0; i < tallas.length; i++) {
        const minimo = tallas[i][1];
        const maximo = tallas[i][2];
        // IF (SIMPLE): peso >= minimo && peso <= maximo
        if (peso >= minimo && peso <= maximo) {
            posicion = i;
            break;
        }
    }

    const talla = tallas[posicion][0];
    const porDia = tallas[posicion][3];
    const alMes = porDia * 30;

    document.getElementById("fila-talla-" + posicion).classList.add("resaltada");

    let aviso = "";
    // IF (SIMPLE): posicion < tallas.length - 1
    if (posicion < tallas.length - 1) {
        // IF ANIDADO (SIMPLE): tallas[posicion][2] - peso < 0.5
        if (tallas[posicion][2] - peso < 0.5) {
            aviso = "<br>💡 Está cerca del límite: pronto necesitará la talla <b>" + tallas[posicion + 1][0] + "</b>.";
        }
    }

    salida.innerHTML =
        "<p>Para <b>" + peso + " kg</b> la talla ideal es <b class='destacado'>" + talla + "</b>." +
        "<br>Usará aprox. <b>" + porDia + " pañales al día</b> (" + alMes + " al mes)." + aviso + "</p>" +
        "<a class='boton-herramienta secundario' href='productos.html#higiene'>Ver pañales</a>";
}


/* =====================================================
   JUGUETE SEGÚN LA EDAD
   ===================================================== */

function recomendarJuguete() {
    const meses = parseInt(document.getElementById("meses-bebe").value);
    const presupuesto = Number(document.getElementById("presupuesto-juguete").value);
    const salida = document.getElementById("resultado-juguete");

    // IF (SIMPLE): isNaN(meses) || meses < 0 || meses > 72
    if (isNaN(meses) || meses < 0 || meses > 72) {
        salida.innerHTML = "<p class='error'>⚠️ Escribe una edad entre 0 y 72 meses.</p>";
        return;
    }

    let etapa;
    // IF - ELSE IF - ELSE (MULTIPLE): meses < 3
    if (meses < 3) {
        etapa = "recien-nacido";
    } else if (meses < 6) {
        etapa = "descubrimiento";
    } else if (meses < 12) {
        etapa = "gateo";
    } else if (meses < 24) {
        etapa = "primeros-pasos";
    } else {
        etapa = "explorador";
    }

    let icono, descripcion, juguete, precioJuguete;
    // SWITCH - CASE: etapa
    switch (etapa) {
        case "recien-nacido":
            icono = "👶";
            descripcion = "Recién nacido: le atraen los contrastes y los sonidos suaves.";
            juguete = "Sonajero";
            precioJuguete = 29.90;
            break;
        case "descubrimiento":
            icono = "🤲";
            descripcion = "Descubrimiento: empieza a agarrar objetos y patalear.";
            juguete = "Gimnasio Musical 5 en 1";
            precioJuguete = 159.92;
            break;
        case "gateo":
            icono = "🧸";
            descripcion = "Gateo: le encanta explorar, apretar botones y escuchar música.";
            juguete = "Arco Musical";
            precioJuguete = 89.90;
            break;
        case "primeros-pasos":
            icono = "🚶";
            descripcion = "Primeros pasos: busca moverse y jugar de pie.";
            juguete = "Gimnasio Musical con Luces";
            precioJuguete = 189.90;
            break;
        default:
            icono = "🧩";
            descripcion = "Pequeño explorador: juegos de encajar, construir e imaginar.";
            juguete = "Gimnasio Musical Rosado";
            precioJuguete = 179.90;
    }

    let mensajePresupuesto = "";
    // IF (SIMPLE): presupuesto > 0
    if (presupuesto > 0) {
        // IF ANIDADO - ELSE (DOBLE): presupuesto >= precioJuguete
        if (presupuesto >= precioJuguete) {
            mensajePresupuesto = "✅ Te alcanza y te sobran " + formatearSoles(presupuesto - precioJuguete) + ".";
        } else {
            mensajePresupuesto = "❌ Te faltan " + formatearSoles(precioJuguete - presupuesto) + " para este juguete.";
        }
    }

    const anios = Math.floor(meses / 12);
    const mesesRestantes = meses % 12;
    const textoEdad = anios > 0 ? anios + " año(s) y " + mesesRestantes + " mes(es)" : meses + " mes(es)";

    salida.innerHTML =
        "<p class='icono-grande'>" + icono + "</p>" +
        "<p><b>" + textoEdad + "</b> — " + descripcion + "</p>" +
        "<p>Te recomendamos: <b>" + juguete + "</b> (" + formatearSoles(precioJuguete) + ")</p>" +
        (mensajePresupuesto !== "" ? "<p>" + mensajePresupuesto + "</p>" : "") +
        "<a class='boton-herramienta secundario' href='productos.html#jugueteria'>Ver juguetería</a>";
}


/* =====================================================
   SIMULADOR DE CUOTAS
   ===================================================== */

// ARREGLO UNIDIMENSIONAL: NOMBRES_MESES
const NOMBRES_MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Set", "Oct", "Nov", "Dic"];

function simularCuotas() {
    const monto = Number(document.getElementById("cuota-monto").value);
    const numeroCuotas = parseInt(document.getElementById("cuota-numero").value);
    const salida = document.getElementById("resultado-cuotas");

    // IF (SIMPLE): isNaN(monto) || monto < 50
    if (isNaN(monto) || monto < 50) {
        salida.innerHTML = "<p class='error'>⚠️ El monto mínimo para pagar en cuotas es S/ 50.00</p>";
        return;
    }

    let interes;
    // SWITCH - CASE: numeroCuotas
    switch (numeroCuotas) {
        case 1:
            interes = 0;
            break;
        case 3:
            interes = 0;
            break;
        case 6:
            interes = 0.05;
            break;
        case 12:
            interes = 0.12;
            break;
        default:
            interes = 0;
    }

    const totalConInteres = monto * (1 + interes);
    const valorCuota = totalConInteres / numeroCuotas;
    const hoy = new Date();

    let filas = "";
    let acumulado = 0;

    // FOR: i <= numeroCuotas
    for (let i = 1; i <= numeroCuotas; i++) {
        acumulado += valorCuota;

        const fechaPago = new Date(hoy.getFullYear(), hoy.getMonth() + i, Math.min(hoy.getDate(), 28));
        const textoFecha = fechaPago.getDate() + " " + NOMBRES_MESES[fechaPago.getMonth()] + " " + fechaPago.getFullYear();

        filas += "<tr><td>" + i + "</td><td>" + textoFecha + "</td><td>" +
                 formatearSoles(valorCuota) + "</td><td>" + formatearSoles(acumulado) + "</td></tr>";
    }

    salida.innerHTML =
        "<p>Pagarás <b>" + numeroCuotas + " cuota(s)</b> de <b>" + formatearSoles(valorCuota) + "</b>" +
        (interes > 0 ? " (interés " + (interes * 100) + "%)" : " <b>sin intereses</b> 🎉") + ".</p>" +
        "<div class='tabla-scroll'><table class='tabla-cuotas'>" +
        "<thead><tr><th>N.°</th><th>Fecha</th><th>Cuota</th><th>Acumulado</th></tr></thead>" +
        "<tbody>" + filas + "</tbody></table></div>";
}


/* =====================================================
   ¿CUÁNTOS PAQUETES DE PAÑALES NECESITO?
   ===================================================== */

function calcularPaquetes() {
    const porDia = parseInt(document.getElementById("panales-dia").value);
    const porPaquete = parseInt(document.getElementById("panales-paquete").value);
    const dias = parseInt(document.getElementById("panales-dias").value);
    const salida = document.getElementById("resultado-paquetes");

    // IF (SIMPLE): !(porDia > 0 && porPaquete > 0 && dias > 0)
    if (!(porDia > 0 && porPaquete > 0 && dias > 0)) {
        salida.innerHTML = "<p class='error'>⚠️ Todos los valores deben ser mayores a 0.</p>";
        return;
    }

    const necesarios = porDia * dias;
    let paquetes = 0;
    let unidades = 0;
    let pasos = "";

    // WHILE: unidades < necesarios
    while (unidades < necesarios) {
        paquetes++;
        unidades += porPaquete;

        // IF (SIMPLE): paquetes <= 6
        if (paquetes <= 6) {
            pasos += "<li>Paquete " + paquetes + " → " + unidades + " pañales</li>";
        }
    }
    // IF (SIMPLE): paquetes > 6
    if (paquetes > 6) {
        pasos += "<li>… y así hasta el paquete " + paquetes + "</li>";
    }

    const sobrantes = unidades - necesarios;

    salida.innerHTML =
        "<p>Necesitas <b>" + necesarios + " pañales</b> para " + dias + " días.</p>" +
        "<ol class='pasos'>" + pasos + "</ol>" +
        "<p>Compra <b class='destacado'>" + paquetes + " paquete(s)</b> y te sobrarán " + sobrantes + " pañales.</p>";
}


/* =====================================================
   INICIO
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {
    cargarTipografia();
    iniciarMenuResponsivo();
    marcarPaginaActiva();
    actualizarContadorCarrito();
    mostrarSaludoUsuario();
    crearBotonArriba();

    document.getElementById("boton-calcular").addEventListener("click", calcularCompra);
    document.getElementById("boton-talla").addEventListener("click", buscarTalla);
    document.getElementById("boton-juguete").addEventListener("click", recomendarJuguete);
    document.getElementById("boton-cuotas").addEventListener("click", simularCuotas);
    document.getElementById("boton-paquetes").addEventListener("click", calcularPaquetes);

    dibujarTablaTallas();
});
