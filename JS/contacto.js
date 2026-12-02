/* =====================================================================
   CONTACTO.JS - BabyShop
   Contacto: validación del formulario y contador de caracteres.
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
   VENTANAS FLOTANTES Y AVISOS
   ===================================================== */

function abrirVentana(titulo, contenidoHTML, botones) {
    cerrarVentana();

    const fondo = document.createElement("div");
    fondo.className = "ventana-fondo";
    fondo.id = "ventana-flotante";

    const ventana = document.createElement("div");
    ventana.className = "ventana";
    ventana.setAttribute("role", "dialog");
    ventana.setAttribute("aria-modal", "true");

    const cabecera = document.createElement("div");
    cabecera.className = "ventana-cabecera";

    const h3 = document.createElement("h3");
    h3.textContent = titulo;

    const cerrar = document.createElement("button");
    cerrar.type = "button";
    cerrar.className = "ventana-cerrar";
    cerrar.setAttribute("aria-label", "Cerrar ventana");
    cerrar.innerHTML = "&#10005;";
    cerrar.addEventListener("click", cerrarVentana);

    cabecera.appendChild(h3);
    cabecera.appendChild(cerrar);

    const cuerpo = document.createElement("div");
    cuerpo.className = "ventana-cuerpo";
    cuerpo.innerHTML = contenidoHTML;

    ventana.appendChild(cabecera);
    ventana.appendChild(cuerpo);

    // IF (SIMPLE): Array.isArray(botones) && botones.length > 0
    if (Array.isArray(botones) && botones.length > 0) {
        const pie = document.createElement("div");
        pie.className = "ventana-pie";

        // FOREACH: botones
        botones.forEach(function (datos) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "boton-ventana " + (datos.clase || "");
            b.textContent = datos.texto;
            b.addEventListener("click", function () {
                // IF ANIDADO - ELSE (DOBLE): typeof datos.accion === "function"
                if (typeof datos.accion === "function") {
                    datos.accion();
                } else {
                    cerrarVentana();
                }
            });
            pie.appendChild(b);
        });
        ventana.appendChild(pie);
    }

    fondo.appendChild(ventana);
    document.body.appendChild(fondo);
    document.body.classList.add("sin-scroll");

    fondo.addEventListener("click", function (evento) {
        // IF (SIMPLE): evento.target === fondo
        if (evento.target === fondo) {
            cerrarVentana();
        }
    });

    cerrar.focus();
}

function cerrarVentana() {
    const fondo = document.getElementById("ventana-flotante");
    // IF (SIMPLE): fondo !== null
    if (fondo !== null) {
        fondo.remove();
        document.body.classList.remove("sin-scroll");
    }
}

function iniciarTeclaEscape() {
    document.addEventListener("keydown", function (evento) {
        // IF (SIMPLE): evento.key === "Escape"
        if (evento.key === "Escape") {
            cerrarVentana();
        }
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
   EXPRESIONES REGULARES
   ===================================================== */

// CONSTANTES: PATRON_CORREO, PATRON_NOMBRE
const PATRON_CORREO  = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PATRON_NOMBRE  = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/;


/* =====================================================
   MENSAJES DE ERROR EN LOS FORMULARIOS
   ===================================================== */

function mostrarError(campo, mensaje) {
    quitarError(campo);
    campo.classList.add("campo-error");

    const texto = document.createElement("small");
    texto.className = "mensaje-error";
    texto.textContent = "⚠️ " + mensaje;
    campo.insertAdjacentElement("afterend", texto);
}

function quitarError(campo) {
    campo.classList.remove("campo-error");
    const siguiente = campo.nextElementSibling;
    // IF (SIMPLE): siguiente !== null && siguiente.classList.co…
    if (siguiente !== null && siguiente.classList.contains("mensaje-error")) {
        siguiente.remove();
    }
}

function limpiarAlEscribir(formulario) {
    const campos = formulario.querySelectorAll("input, textarea, select");
    // FOREACH: campos
    campos.forEach(function (campo) {
        campo.addEventListener("input", function () {
            quitarError(campo);
        });
    });
}


/* =====================================================
   CONTACTO Y RECLAMOS
   ===================================================== */

// CONSTANTE: MAX_CARACTERES
const MAX_CARACTERES = 500;

function iniciarContacto() {
    const formulario = document.getElementById("form-contacto");
    if (formulario === null) {
        return;
    }

    formulario.setAttribute("novalidate", "");
    limpiarAlEscribir(formulario);

    const tipo    = document.getElementById("tipo");
    const nombre  = document.getElementById("nombre");
    const correo  = document.getElementById("email");
    const mensaje = document.getElementById("mensaje");

    const usuario = leerDato(CLAVE_USUARIO, null);
    // IF (SIMPLE): usuario !== null
    if (usuario !== null) {
        nombre.value = usuario.nombre;
        correo.value = usuario.email;
    }

    // PROPIEDAD DE NAVEGACION: LOCATION.SEARCH
    const parametros = new URLSearchParams(window.location.search);
    // IF (SIMPLE): parametros.has("pregunta")
    if (parametros.has("pregunta")) {
        tipo.value = "consulta";
        mensaje.value = parametros.get("pregunta");
    }

    mensaje.setAttribute("maxlength", MAX_CARACTERES);
    const contador = document.createElement("small");
    contador.className = "contador-caracteres";
    mensaje.insertAdjacentElement("afterend", contador);

    function actualizarContador() {
        const restantes = MAX_CARACTERES - mensaje.value.length;
        contador.textContent = restantes + " caracteres disponibles";

        contador.classList.toggle("poco", restantes < 50);
    }
    mensaje.addEventListener("input", actualizarContador);

    function actualizarTipo() {
        // SWITCH - CASE: tipo.value
        switch (tipo.value) {
            case "reclamo":
                mensaje.placeholder = "Describe el problema: producto, fecha de compra y n.° de pedido.";
                break;
            case "sugerencia":
                mensaje.placeholder = "Cuéntanos qué podemos mejorar 💡";
                break;
            default:
                mensaje.placeholder = "Escribe brevemente tu consulta";
        }
    }
    tipo.addEventListener("change", actualizarTipo);

    actualizarContador();
    actualizarTipo();

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        let valido = true;

        // IF (SIMPLE): nombre.value.trim().length < 3 || !PATRON_NO…
        if (nombre.value.trim().length < 3 || !PATRON_NOMBRE.test(nombre.value.trim())) {
            mostrarError(nombre, "Escribe tu nombre (solo letras).");
            valido = false;
        }
        // IF (SIMPLE): !PATRON_CORREO.test(correo.value.trim())
        if (!PATRON_CORREO.test(correo.value.trim())) {
            mostrarError(correo, "Escribe un correo válido.");
            valido = false;
        }

        const minimo = tipo.value === "reclamo" ? 30 : 10;
        // IF (SIMPLE): mensaje.value.trim().length < minimo
        if (mensaje.value.trim().length < minimo) {
            mostrarError(mensaje, "El mensaje debe tener al menos " + minimo + " caracteres.");
            valido = false;
        }

        if (!valido) {
            return;
        }

        // IF (SIMPLE): tipo.value === "reclamo"
        if (tipo.value === "reclamo") {
            // CONFIRMACION: CONFIRM
            const seguro = confirm("Vas a registrar un RECLAMO en el Libro de Reclamaciones.\n¿Deseas continuar?");
            // IF ANIDADO (SIMPLE): !seguro
            if (!seguro) {
                return;
            }
        }

        const ticket = new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000);

        let tipoTexto;
        // IF - ELSE IF - ELSE (MULTIPLE): tipo.value === "reclamo"
        if (tipo.value === "reclamo") {
            tipoTexto = "reclamo";
        } else if (tipo.value === "sugerencia") {
            tipoTexto = "sugerencia";
        } else {
            tipoTexto = "consulta";
        }

        abrirVentana(
            "📨 ¡Mensaje enviado!",
            "<p>Gracias <b>" + nombre.value.trim() + "</b>, recibimos tu " + tipoTexto + ".</p>" +
            "<p>Número de ticket: <b>" + ticket + "</b></p>" +
            "<p>Te responderemos a <b>" + correo.value.trim() + "</b> en un plazo máximo de 48 horas.</p>"
        );

        formulario.reset();
        actualizarContador();
        actualizarTipo();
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
    iniciarTeclaEscape();

    iniciarContacto();
});
