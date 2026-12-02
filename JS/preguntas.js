/* =====================================================================
   PREGUNTAS.JS - BabyShop
   Preguntas frecuentes: buscador, temas y acordeón.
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
   PREGUNTAS FRECUENTES
   ===================================================== */

// ARREGLO UNIDIMENSIONAL: preguntas
const preguntas = [
    { tema: "Envíos", pregunta: "¿Cuánto cuesta el envío?",
      respuesta: "El envío es gratis en compras desde S/250.00 en Jacobo Hunter. Para compras menores el costo es de S/15.00 dentro de Arequipa." },
    { tema: "Envíos", pregunta: "¿En cuánto tiempo llega mi pedido?",
      respuesta: "En Hunter y distritos cercanos entregamos en 24 a 48 horas hábiles. Te llamaremos al celular que registres al finalizar la compra." },
    { tema: "Pagos", pregunta: "¿Qué medios de pago aceptan?",
      respuesta: "Aceptamos Yape, Plin, tarjetas de débito y crédito, y efectivo contra entrega." },
    { tema: "Pagos", pregunta: "¿Puedo pagar en cuotas?",
      respuesta: "Sí, con tarjeta de crédito puedes pagar hasta en 12 cuotas. Las compras en 3 cuotas no tienen intereses. Prueba nuestro simulador en la página Herramientas." },
    { tema: "Cupones", pregunta: "¿Cómo uso un cupón de descuento?",
      respuesta: "En el carrito escribe el código en el campo \"¿Tienes un cupón?\" y presiona Aplicar. Solo puedes usar un cupón por compra." },
    { tema: "Cupones", pregunta: "¿Cómo obtengo el 30% de mi primera compra?",
      respuesta: "Regístrate como cliente y recibirás el cupón PRIMERA30. Es válido una sola vez." },
    { tema: "Productos", pregunta: "¿Los productos tienen garantía?",
      respuesta: "Todos los coches, sillas de auto y cunas tienen la garantía del fabricante. Guarda tu comprobante de compra." },
    { tema: "Productos", pregunta: "¿Cómo sé qué talla de pañal necesita mi bebé?",
      respuesta: "La talla depende del peso. Usa la herramienta \"Talla de pañal ideal\" en la página Herramientas para calcularla." },
    { tema: "Cambios", pregunta: "¿Puedo cambiar o devolver un producto?",
      respuesta: "Tienes 7 días desde la entrega para solicitar un cambio, siempre que el producto esté sin usar y en su empaque original." },
    { tema: "Cambios", pregunta: "¿Dónde registro un reclamo?",
      respuesta: "En la página Contacto elige \"Libro de Reclamos\" como tipo de solicitud. Te daremos un número de ticket." }
];


/* =====================================================
   TEMAS
   ===================================================== */

function crearOpcionesTema() {
    const select = document.getElementById("filtro-tema");
    // ARREGLO UNIDIMENSIONAL: temas
    const temas = [];

    // FOR...OF: preguntas
    for (const p of preguntas) {
        // IF (SIMPLE): temas.indexOf(p.tema) === -1
        if (temas.indexOf(p.tema) === -1) {
            temas.push(p.tema);
        }
    }

    // FOREACH: temas
    temas.forEach(function (tema) {
        const opcion = document.createElement("option");
        opcion.value = tema;
        opcion.textContent = tema;
        select.appendChild(opcion);
    });
}


/* =====================================================
   DIBUJAR EL ACORDEÓN
   ===================================================== */

function dibujarPreguntas() {
    const contenedor = document.getElementById("lista-preguntas");
    const texto = document.getElementById("buscar-pregunta").value.trim().toLowerCase();
    const tema = document.getElementById("filtro-tema").value;
    let visibles = 0;

    contenedor.innerHTML = "";

    // FOREACH: preguntas
    preguntas.forEach(function (p, indice) {
        const coincideTema = tema === "todos" || p.tema === tema;
        const coincideTexto = p.pregunta.toLowerCase().includes(texto) ||
                              p.respuesta.toLowerCase().includes(texto);

        if (!(coincideTema && coincideTexto)) {
            return;
        }
        visibles++;

        const item = document.createElement("div");
        item.className = "pregunta";

        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "pregunta-titulo";
        boton.setAttribute("aria-expanded", "false");
        boton.innerHTML = "<span class='pregunta-tema'>" + p.tema + "</span> " + p.pregunta + "<span class='flecha'>▾</span>";

        const respuesta = document.createElement("div");
        respuesta.className = "pregunta-respuesta";
        respuesta.innerHTML =
            "<p>" + p.respuesta + "</p>" +
            "<p class='te-sirvio'>¿Te sirvió esta respuesta? " +
            "<button type='button' class='boton-sirvio' data-indice='" + indice + "'>👍 Sí</button> " +
            "<button type='button' class='boton-no-sirvio' data-indice='" + indice + "'>👎 No</button></p>";

        boton.addEventListener("click", function () {
            const abierta = item.classList.toggle("abierta");
            boton.setAttribute("aria-expanded", abierta ? "true" : "false");
        });

        item.appendChild(boton);
        item.appendChild(respuesta);
        contenedor.appendChild(item);
    });

    const resultado = document.getElementById("resultado-preguntas");
    // IF - ELSE (DOBLE): visibles === 0
    if (visibles === 0) {
        resultado.textContent = "No encontramos preguntas. Prueba con otra palabra o haznos tu consulta.";
    } else {
        resultado.textContent = visibles + " pregunta(s) encontrada(s).";
    }
}


/* =====================================================
   ABRIR / CERRAR TODAS
   ===================================================== */

function abrirTodas(abrir) {
    const items = document.querySelectorAll(".pregunta");

    // FOR: i < items.length
    for (let i = 0; i < items.length; i++) {
        // IF - ELSE (DOBLE): abrir
        if (abrir) {
            items[i].classList.add("abierta");
        } else {
            items[i].classList.remove("abierta");
        }
    }
}


/* =====================================================
   ¿TE SIRVIÓ?
   ===================================================== */

function responderUtilidad(evento) {
    const si = evento.target.closest(".boton-sirvio");
    const no = evento.target.closest(".boton-no-sirvio");

    // IF - ELSE IF (MULTIPLE): si !== null
    if (si !== null) {
        mostrarAviso("¡Gracias por tu opinión! 😊");
    } else if (no !== null) {
        const pregunta = preguntas[Number(no.dataset.indice)].pregunta;
        // CONFIRMACION: CONFIRM + IF ANIDADO (SIMPLE): confirm("Lamentamos que no te haya servido.\…
        if (confirm("Lamentamos que no te haya servido.\n¿Quieres escribirnos sobre: \"" + pregunta + "\"?")) {
            irAContacto(pregunta);
        }
    }
}


/* =====================================================
   HACER OTRA PREGUNTA
   ===================================================== */

function irAContacto(texto) {
    // PROPIEDAD DE NAVEGACION: LOCATION.HREF
    window.location.href = "contacto.html?pregunta=" + encodeURIComponent(texto);
}

function hacerPregunta() {
    // ENTRADA: PROMPT
    const texto = prompt("¿Cuál es tu pregunta?");

    if (texto === null) {
        return;
    }
    // IF - ELSE (DOBLE): texto.trim().length < 5
    if (texto.trim().length < 5) {
        // SALIDA: ALERT
        alert("Escribe una pregunta un poco más detallada.");
    } else {
        // SALIDA: ALERT
        alert("Te llevaremos al formulario de contacto con tu pregunta ya escrita. ✍️");
        irAContacto(texto.trim());
    }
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

    crearOpcionesTema();
    dibujarPreguntas();

    document.getElementById("buscar-pregunta").addEventListener("input", dibujarPreguntas);
    document.getElementById("filtro-tema").addEventListener("change", dibujarPreguntas);
    document.getElementById("boton-abrir-todas").addEventListener("click", function () { abrirTodas(true); });
    document.getElementById("boton-cerrar-todas").addEventListener("click", function () { abrirTodas(false); });
    document.getElementById("boton-otra-pregunta").addEventListener("click", hacerPregunta);
    document.getElementById("lista-preguntas").addEventListener("click", responderUtilidad);
});
