/* =====================================================================
   CARRITO.JS - BabyShop
   Carrito: cantidades, cupones, totales y finalizar compra.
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

function guardarDato(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
        console.warn("No se pudo guardar en el navegador:", error);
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
   VENTANAS FLOTANTES Y AVISOS
   ===================================================== */

function mostrarAviso(texto) {
    const aviso = document.createElement("div");
    aviso.className = "aviso";
    aviso.setAttribute("role", "status");
    aviso.textContent = texto;
    document.body.appendChild(aviso);

    setTimeout(function () { aviso.classList.add("visible"); }, 20);

    setTimeout(function () {
        aviso.classList.remove("visible");
        setTimeout(function () { aviso.remove(); }, 400);
    }, 3000);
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
   CONSTANTES DEL CARRITO
   ===================================================== */

// CONSTANTE: COSTO_ENVIO
const COSTO_ENVIO = 15.00;

// ARREGLO UNIDIMENSIONAL: PRODUCTOS_EJEMPLO
const PRODUCTOS_EJEMPLO = [
    { nombre: "Coche Paseo Zuri 360°",    marca: "INFANTI", imagen: "../IMG/PRODUCTOS/COCHES/CIR.jpg",  precio: 659.40,  precioAntes: 1099.00, cantidad: 1 },
    { nombre: "Coches Travel System F80", marca: "INFANTI", imagen: "../IMG/PRODUCTOS/COCHES/CIGB.jpg", precio: 1189.30, precioAntes: 1699.00, cantidad: 1 },
    { nombre: "Coche Bastón Pipa",        marca: "INFANTI", imagen: "../IMG/PRODUCTOS/COCHES/CIF.jpg",  precio: 399.00,  precioAntes: 399.00,  cantidad: 2 },
    { nombre: "Coche Paseo Nino",         marca: "INFANTI", imagen: "../IMG/PRODUCTOS/COCHES/CIG.jpg",  precio: 404.10,  precioAntes: 449.00,  cantidad: 1 }
];

// ARREGLO UNIDIMENSIONAL: carrito + VARIABLES (LET): carrito, cuponAplicado
let carrito = [];
let cuponAplicado = null;


/* =====================================================
   CARGAR EL CARRITO GUARDADO
   ===================================================== */

function cargarCarrito() {
    const guardado = leerCarrito();

    // IF - ELSE (DOBLE): guardado === null
    if (guardado === null) {
        carrito = PRODUCTOS_EJEMPLO.slice();
        guardarCarrito();
    } else {
        carrito = guardado;
    }
}

function guardarCarrito() {
    guardarDato(CLAVE_CARRITO, carrito);
    actualizarContadorCarrito();
}


/* =====================================================
   CÁLCULOS
   ===================================================== */

function calcularTotales() {
    let precioRegular = 0;
    let subtotal = 0;
    let unidades = 0;

    // FOREACH: carrito
    carrito.forEach(function (producto) {
        precioRegular += producto.precioAntes * producto.cantidad;
        subtotal      += producto.precio * producto.cantidad;
        unidades      += producto.cantidad;
    });

    const descuentos = precioRegular - subtotal;

    let descuentoCupon = 0;
    // IF (SIMPLE): cuponAplicado !== null
    if (cuponAplicado !== null) {
        // IF ANIDADO - ELSE (DOBLE): cuponAplicado.tipo === "porcentaje"
        if (cuponAplicado.tipo === "porcentaje") {
            descuentoCupon = subtotal * cuponAplicado.valor / 100;
        } else {
            descuentoCupon = cuponAplicado.valor;
        }

        descuentoCupon = Math.min(descuentoCupon, subtotal);
    }

    const despuesCupon = subtotal - descuentoCupon;

    let envio;
    // IF - ELSE (DOBLE): despuesCupon >= MONTO_ENVIO_GRATIS || unidad…
    if (despuesCupon >= MONTO_ENVIO_GRATIS || unidades === 0) {
        envio = 0;
    } else {
        envio = COSTO_ENVIO;
    }

    const total = despuesCupon + envio;

    return {
        precioRegular: precioRegular,
        descuentos: descuentos,
        subtotal: subtotal,
        descuentoCupon: descuentoCupon,
        envio: envio,
        total: total,
        unidades: unidades,
        faltaParaEnvio: MONTO_ENVIO_GRATIS - despuesCupon
    };
}


/* =====================================================
   DIBUJAR LA TABLA DEL CARRITO
   ===================================================== */

function dibujarCarrito() {
    const cuerpo = document.getElementById("cuerpo-carrito");
    cuerpo.innerHTML = "";

    // IF (SIMPLE): carrito.length === 0
    if (carrito.length === 0) {
        const fila = document.createElement("tr");
        fila.innerHTML =
            "<td colspan='5' class='carrito-vacio'>" +
                "🛒 Tu carrito está vacío.<br>" +
                "<a href='productos.html'>Ir al catálogo</a>" +
            "</td>";
        cuerpo.appendChild(fila);
        dibujarResumen();
        return;
    }

    // FOR: i < carrito.length
    for (let i = 0; i < carrito.length; i++) {
        const p = carrito[i];
        const tieneDescuento = p.precioAntes > p.precio;

        const porcentaje = Math.round((1 - p.precio / p.precioAntes) * 100);

        const fila = document.createElement("tr");

        let htmlProducto =
            "<td class='carrito-producto'>" +
                "<img src='" + p.imagen + "' alt='" + p.nombre + "'>" +
                "<div><small>" + p.marca + "</small><b>" + p.nombre + "</b>";
        // IF (SIMPLE): tieneDescuento
        if (tieneDescuento) {
            htmlProducto += "<span class='etiqueta-dcto'>-" + porcentaje + "% dcto</span>";
        }
        htmlProducto += "</div></td>";

        let htmlPrecio = "<td>";
        // IF (SIMPLE): tieneDescuento
        if (tieneDescuento) {
            htmlPrecio += "<strike>" + formatearSoles(p.precioAntes) + "</strike><br>";
        }
        htmlPrecio += formatearSoles(p.precio) + "</td>";

        const htmlCantidad =
            "<td><div class='control-cantidad'>" +
                "<button type='button' class='boton-cantidad' data-accion='restar' data-indice='" + i + "' aria-label='Restar'>−</button>" +
                "<span>" + p.cantidad + "</span>" +
                "<button type='button' class='boton-cantidad' data-accion='sumar' data-indice='" + i + "' aria-label='Sumar'>+</button>" +
            "</div></td>";

        const htmlSubtotal = "<td><b>" + formatearSoles(p.precio * p.cantidad) + "</b></td>";

        const htmlQuitar =
            "<td><button type='button' class='boton-quitar' data-accion='quitar' data-indice='" + i + "' title='Quitar producto'>✕</button></td>";

        fila.innerHTML = htmlProducto + htmlPrecio + htmlCantidad + htmlSubtotal + htmlQuitar;
        cuerpo.appendChild(fila);
    }

    dibujarResumen();
}


/* =====================================================
   DIBUJAR EL RESUMEN DEL PEDIDO
   ===================================================== */

function dibujarResumen() {
    const t = calcularTotales();

    document.getElementById("texto-cantidad").textContent = t.unidades + (t.unidades === 1 ? " producto" : " productos");
    document.getElementById("res-regular").textContent    = formatearSoles(t.precioRegular);
    document.getElementById("res-descuentos").textContent = "- " + formatearSoles(t.descuentos);
    document.getElementById("res-subtotal-texto").textContent = "Subtotal (" + t.unidades + " productos)";
    document.getElementById("res-subtotal").textContent   = formatearSoles(t.subtotal);
    document.getElementById("res-total").textContent      = formatearSoles(t.total);

    const filaCupon = document.getElementById("fila-cupon");
    // IF - ELSE (DOBLE): cuponAplicado !== null
    if (cuponAplicado !== null) {
        filaCupon.style.display = "table-row";
        document.getElementById("res-cupon-texto").textContent = "Cupón " + cuponAplicado.codigo;
        document.getElementById("res-cupon").textContent = "- " + formatearSoles(t.descuentoCupon);
    } else {
        filaCupon.style.display = "none";
    }

    const celdaEnvio = document.getElementById("res-envio");
    const nota = document.getElementById("nota-envio");
    // IF - ELSE (DOBLE): t.envio === 0
    if (t.envio === 0) {
        celdaEnvio.textContent = "¡Gratis!";
        celdaEnvio.className = "gratis";
        nota.textContent = "Envío gratis por compras superiores a S/250.00";
    } else {
        celdaEnvio.textContent = formatearSoles(t.envio);
        celdaEnvio.className = "";
        nota.textContent = "Te faltan " + formatearSoles(t.faltaParaEnvio) + " para tener envío gratis 🚚";
    }
}


/* =====================================================
   BOTONES - / + / QUITAR
   ===================================================== */

function iniciarBotonesTabla() {
    const cuerpo = document.getElementById("cuerpo-carrito");

    cuerpo.addEventListener("click", function (evento) {
        const boton = evento.target.closest("button");
        if (boton === null) {
            return;
        }

        const accion = boton.dataset.accion;
        const indice = parseInt(boton.dataset.indice);
        const producto = carrito[indice];

        // SWITCH - CASE: accion
        switch (accion) {
            case "sumar":

                // IF - ELSE (DOBLE): producto.cantidad < 10
                if (producto.cantidad < 10) {
                    producto.cantidad++;
                } else {
                    // SALIDA: ALERT
                    alert("Puedes llevar como máximo 10 unidades de este producto.");
                }
                break;

            case "restar":

                // CONFIRMACION: CONFIRM + IF - ELSE IF (MULTIPLE): producto.cantidad > 1
                if (producto.cantidad > 1) {
                    producto.cantidad--;
                } else if (confirm("¿Deseas quitar \"" + producto.nombre + "\" del carrito?")) {
                    carrito.splice(indice, 1);
                }
                break;

            case "quitar":
                // CONFIRMACION: CONFIRM + IF (SIMPLE): confirm("¿Seguro que deseas quitar \"" + pro…
                if (confirm("¿Seguro que deseas quitar \"" + producto.nombre + "\"?")) {
                    carrito.splice(indice, 1);
                    mostrarAviso("Producto eliminado del carrito");
                }
                break;

            default:
                return;
        }

        guardarCarrito();
        dibujarCarrito();
    });
}


/* =====================================================
   CUPONES DE DESCUENTO
   ===================================================== */

function aplicarCupon() {
    const entrada = document.getElementById("codigo-cupon");
    const mensaje = document.getElementById("mensaje-cupon");

    const codigo = entrada.value.trim().toUpperCase();

    // IF (SIMPLE): codigo === ""
    if (codigo === "") {
        // SALIDA: ALERT
        alert("Escribe un código de cupón.");
        entrada.focus();
        return;
    }

    // IF (SIMPLE): carrito.length === 0
    if (carrito.length === 0) {
        // SALIDA: ALERT
        alert("Tu carrito está vacío. Agrega productos antes de usar un cupón.");
        return;
    }

    const subtotal = calcularTotales().subtotal;

    // SWITCH - CASE: codigo
    switch (codigo) {
        case "POWERPAY30":

            // IF - ELSE (DOBLE): subtotal >= 100
            if (subtotal >= 100) {
                cuponAplicado = { codigo: codigo, tipo: "fijo", valor: 30 };
            } else {
                // SALIDA: ALERT
                alert("El cupón POWERPAY30 es válido en compras desde S/100.00");
                return;
            }
            break;

        case "AREQUIPEÑO":
        case "AREQUIPENO":
            cuponAplicado = { codigo: "AREQUIPEÑO", tipo: "porcentaje", valor: 10 };
            break;

        case "PRIMERA30": {
            const usuario = leerDato(CLAVE_USUARIO, null);
            // IF - ELSE (DOBLE): usuario !== null
            if (usuario !== null) {
                // IF ANIDADO - ELSE (DOBLE): usuario.usoPrimeraCompra === true
                if (usuario.usoPrimeraCompra === true) {
                    // SALIDA: ALERT
                    alert("Ya usaste tu cupón de primera compra.");
                    return;
                } else {
                    cuponAplicado = { codigo: codigo, tipo: "porcentaje", valor: 30 };
                }
            } else {
                // CONFIRMACION: CONFIRM + IF ANIDADO (SIMPLE): confirm("El cupón PRIMERA30 es para clientes…
                if (confirm("El cupón PRIMERA30 es para clientes registrados.\n¿Deseas registrarte ahora?")) {
                    // PROPIEDAD DE NAVEGACION: LOCATION.HREF
                    window.location.href = "registro.html";
                }
                return;
            }
            break;
        }

        default:
            // SALIDA: ALERT
            alert("El cupón \"" + codigo + "\" no existe o ya venció.");
            entrada.select();
            return;
    }

    mensaje.textContent = "✅ Cupón " + cuponAplicado.codigo + " aplicado";
    mostrarAviso("Cupón aplicado correctamente 🎟️");
    dibujarResumen();
}

function quitarCupon() {
    cuponAplicado = null;
    document.getElementById("codigo-cupon").value = "";
    document.getElementById("mensaje-cupon").textContent = "";
    dibujarResumen();
}


/* =====================================================
   VACIAR CARRITO
   ===================================================== */

function vaciarCarrito() {
    // IF (SIMPLE): carrito.length === 0
    if (carrito.length === 0) {
        // SALIDA: ALERT
        alert("Tu carrito ya está vacío.");
        return;
    }

    // CONFIRMACION: CONFIRM
    const respuesta = confirm("¿Seguro que deseas vaciar tu carrito?");
    // IF (SIMPLE): respuesta
    if (respuesta) {
        carrito = [];
        quitarCupon();
        guardarCarrito();
        dibujarCarrito();
    }
}


/* =====================================================
   FINALIZAR COMPRA
   ===================================================== */

function esCelularValido(texto) {
    return /^9\d{8}$/.test(texto);
}

function finalizarCompra(evento) {
    evento.preventDefault();

    // IF (SIMPLE): carrito.length === 0
    if (carrito.length === 0) {
        // SALIDA: ALERT
        alert("Agrega productos al carrito antes de finalizar la compra.");
        return;
    }

    const t = calcularTotales();

    // CONFIRMACION: CONFIRM
    const continuar = confirm(
        "Resumen de tu compra:\n\n" +
        "Productos: " + t.unidades + "\n" +
        "Total a pagar: " + formatearSoles(t.total) + "\n\n" +
        "¿Deseas confirmar el pedido?"
    );
    if (!continuar) {
        return;
    }

    // ENTRADA: PROMPT
    let celular = prompt("Ingresa tu número de celular para coordinar la entrega (9 dígitos):");
    let intentos = 1;

    // WHILE: celular !== null && !esCelularValido(ce…
    while (celular !== null && !esCelularValido(celular.trim())) {
        intentos++;
        // IF (SIMPLE): intentos > 3
        if (intentos > 3) {
            // SALIDA: ALERT
            alert("Demasiados intentos. Vuelve a intentarlo más tarde.");
            return;
        }
        // ENTRADA: PROMPT
        celular = prompt("Número no válido. Debe tener 9 dígitos y empezar con 9.\nIntento " + intentos + " de 3:");
    }

    // IF (SIMPLE): celular === null
    if (celular === null) {
        // SALIDA: ALERT
        alert("Compra cancelada.");
        return;
    }

    const numeroPedido = "BS-" + Math.floor(100000 + Math.random() * 900000);

    // IF (SIMPLE): cuponAplicado !== null && cuponAplicado.codi…
    if (cuponAplicado !== null && cuponAplicado.codigo === "PRIMERA30") {
        const usuario = leerDato(CLAVE_USUARIO, null);
        // IF ANIDADO (SIMPLE): usuario !== null
        if (usuario !== null) {
            usuario.usoPrimeraCompra = true;
            guardarDato(CLAVE_USUARIO, usuario);
        }
    }

    guardarPedido(numeroPedido, t, celular.trim());

    const caja = document.getElementById("confirmacion");
    document.getElementById("conf-pedido").textContent = numeroPedido;
    document.getElementById("conf-total").textContent = formatearSoles(t.total);
    document.getElementById("conf-celular").textContent = celular.trim();
    caja.classList.add("visible");

    carrito = [];
    quitarCupon();
    guardarCarrito();
    dibujarCarrito();

    // SALIDA: ALERT
    alert("¡Gracias por tu compra! 🎉\nTu número de pedido es " + numeroPedido);
    caja.scrollIntoView({ behavior: "smooth", block: "center" });
}


/* =====================================================
   GUARDAR EL PEDIDO EN "MIS PEDIDOS"
   ===================================================== */

// CONSTANTE: CLAVE_PEDIDOS
const CLAVE_PEDIDOS = "babyshop_pedidos";

function guardarPedido(numero, totales, celular) {
    const pedidos = leerDato(CLAVE_PEDIDOS, []);
    const items = carrito.map(function (producto) {
        return {
            nombre: producto.nombre,
            imagen: producto.imagen,
            cantidad: producto.cantidad,
            precio: producto.precio
        };
    });

    pedidos.push({
        numero: numero,
        fecha: new Date().toISOString(),
        unidades: totales.unidades,
        total: totales.total,
        envio: totales.envio,
        estado: "En preparación",
        celular: celular,
        items: items
    });
    guardarDato(CLAVE_PEDIDOS, pedidos);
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

    cargarCarrito();
    dibujarCarrito();
    iniciarBotonesTabla();

    document.getElementById("boton-cupon").addEventListener("click", aplicarCupon);
    document.getElementById("boton-quitar-cupon").addEventListener("click", quitarCupon);
    document.getElementById("boton-vaciar").addEventListener("click", vaciarCarrito);
    document.getElementById("boton-finalizar").addEventListener("click", finalizarCompra);

    document.getElementById("codigo-cupon").addEventListener("keydown", function (evento) {
        // IF (SIMPLE): evento.key === "Enter"
        if (evento.key === "Enter") {
            aplicarCupon();
        }
    });

    document.getElementById("boton-cerrar-confirmacion").addEventListener("click", function (evento) {
        evento.preventDefault();
        document.getElementById("confirmacion").classList.remove("visible");
    });
});
