/* =====================================================================
   TERMINOS.JS - BabyShop
   Términos y privacidad: índice y sección actual.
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
   ÍNDICE DEL DOCUMENTO
   ===================================================== */

function crearIndice() {
    const contenido = document.getElementById("contenido-legal");
    const indice = document.getElementById("indice");

    // FOR...OF: contenido.children
    for (const seccion of contenido.children) {
        const titulo = seccion.firstElementChild;
        const li = document.createElement("li");
        const enlace = document.createElement("a");
        enlace.setAttribute("href", "#" + seccion.id);
        enlace.textContent = titulo.textContent;
        li.appendChild(enlace);
        indice.appendChild(li);
    }
}


/* =====================================================
   SECCIÓN QUE SE ESTÁ LEYENDO
   ===================================================== */

function marcarSeccionActual() {
    const contenido = document.getElementById("contenido-legal");
    const enlaces = document.querySelectorAll("#indice a");
    let actual = contenido.firstElementChild;

    let seccion = contenido.firstElementChild;
    // WHILE: seccion !== null
    while (seccion !== null) {
        // IF (SIMPLE): seccion.getBoundingClientRect().top < 160
        if (seccion.getBoundingClientRect().top < 160) {
            actual = seccion;
        }
        seccion = seccion.nextElementSibling;
    }

    // FOREACH: enlaces
    enlaces.forEach(function (enlace) {
        // IF - ELSE (DOBLE): enlace.getAttribute("href") === "#" + actual…
        if (enlace.getAttribute("href") === "#" + actual.id) {
            enlace.classList.add("actual");
        } else {
            enlace.classList.remove("actual");
        }
    });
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

    crearIndice();
    marcarSeccionActual();
    window.addEventListener("scroll", marcarSeccionActual);
    document.getElementById("boton-imprimir").addEventListener("click", function () {
        window.print();
    });
});
