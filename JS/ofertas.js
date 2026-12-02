/* =====================================================================
   OFERTAS.JS - BabyShop
   Ofertas: cuenta regresiva de la semana, búsqueda, filtros por precio, orden y carrito.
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

function convertirPrecio(texto) {
    return parseFloat(texto.replace("S/", "").replace(/,/g, "").trim());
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
   AGREGAR AL CARRITO
   ===================================================== */

function leerProductoDesdeTarjeta(contenedor) {
    const imagen = contenedor.querySelector("img");
    const marca = contenedor.querySelector("small");
    const precios = contenedor.textContent.match(/S\/\s?[\d,]+\.\d{2}/g) || [];

    const precioActual = convertirPrecio(precios[precios.length - 1] || "0");
    let precioAntes = precioActual;
    // IF (SIMPLE): precios.length > 1
    if (precios.length > 1) {
        precioAntes = convertirPrecio(precios[0]);
    }

    return {
        nombre: imagen ? imagen.getAttribute("alt") : "Producto",
        marca: marca ? marca.textContent.trim() : "BABYSHOP",
        imagen: imagen ? imagen.getAttribute("src") : "",
        precio: precioActual,
        precioAntes: precioAntes,
        cantidad: 1
    };
}

function agregarAlCarrito(producto) {
    let carrito = leerCarrito();
    // IF (SIMPLE): carrito === null
    if (carrito === null) {
        carrito = [];
    }

    let encontrado = false;
    // FOR: i < carrito.length
    for (let i = 0; i < carrito.length; i++) {
        // IF (SIMPLE): carrito[i].nombre === producto.nombre
        if (carrito[i].nombre === producto.nombre) {
            carrito[i].cantidad += producto.cantidad;
            encontrado = true;
            break;
        }
    }

    // IF (SIMPLE): !encontrado
    if (!encontrado) {
        carrito.push(producto);
    }

    guardarDato(CLAVE_CARRITO, carrito);
    actualizarContadorCarrito();
}

function ventanaAgregado(producto) {
    // PROPIEDAD DE NAVEGACION: LOCATION.HREF
    abrirVentana(
        "✅ Agregado al carrito",
        "<div class='ventana-producto'>" +
            "<img src='" + producto.imagen + "' alt=''>" +
            "<div><small>" + producto.marca + "</small>" +
            "<b>" + producto.nombre + "</b>" +
            "<span>" + formatearSoles(producto.precio) + "</span></div>" +
        "</div>" +
        "<p>Tienes <b>" + contarProductos(leerCarrito()) + "</b> producto(s) en tu carrito.</p>",
        [
            { texto: "Seguir comprando", clase: "secundario" },
            {
                texto: "Ir al carrito 🛒",
                clase: "principal",
                accion: function () { window.location.href = "carrito.html"; }
            }
        ]
    );
}

function iniciarBotonesAgregar() {
    const formularios = document.querySelectorAll(".form-agregar");

    // FOREACH: formularios
    formularios.forEach(function (formulario) {
        formulario.addEventListener("submit", function (evento) {
            evento.preventDefault();

            const tarjeta = formulario.closest(".producto, td");
            if (tarjeta === null) {
                return;
            }

            const producto = leerProductoDesdeTarjeta(tarjeta);
            agregarAlCarrito(producto);
            ventanaAgregado(producto);
        });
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
   DATOS DE CADA PRODUCTO
   ===================================================== */

// ARREGLO UNIDIMENSIONAL: listaProductos
let listaProductos = [];

function prepararProductos() {
    const tarjetas = document.querySelectorAll(".producto");

    // FOREACH: tarjetas
    tarjetas.forEach(function (tarjeta, posicion) {
        const nombre = tarjeta.querySelector("b").textContent;
        const marca  = tarjeta.querySelector("small").textContent;
        const precioTexto = tarjeta.querySelector(".precio-oferta, .precio-normal").textContent;
        const etiqueta = tarjeta.querySelector(".etiqueta");

        let descuento = 0;
        // IF (SIMPLE): etiqueta !== null
        if (etiqueta !== null) {
            descuento = parseInt(etiqueta.textContent.replace(/[^0-9]/g, ""));
        }

        listaProductos.push({
            tarjeta: tarjeta,
            nombre: nombre.toLowerCase(),
            marca: marca.toLowerCase(),
            precio: convertirPrecio(precioTexto),
            descuento: descuento,
            posicionOriginal: posicion
        });
    });
}


/* =====================================================
   FILTRAR
   ===================================================== */

function cumpleRangoPrecio(precio, rango) {
    // SWITCH - CASE: rango
    switch (rango) {
        case "menos100":
            return precio < 100;
        case "100a500":
            return precio >= 100 && precio <= 500;
        case "mas500":
            return precio > 500;
        default:
            return true;
    }
}

// OPERACION BUSCAR: filtrarProductos
function filtrarProductos() {
    const texto = quitarTildes(document.getElementById("buscar").value.trim().toLowerCase());
    const rango = document.getElementById("filtro-precio").value;
    const soloOfertas = document.getElementById("solo-ofertas").checked;
    let visibles = 0;

    // FOREACH: listaProductos
    listaProductos.forEach(function (producto) {
        const coincideTexto =
            texto === "" ||
            quitarTildes(producto.nombre).includes(texto) ||
            quitarTildes(producto.marca).includes(texto);

        const coincidePrecio = cumpleRangoPrecio(producto.precio, rango);
        const coincideOferta = !soloOfertas || producto.descuento > 0;

        // IF - ELSE (DOBLE): coincideTexto && coincidePrecio && coincideO…
        if (coincideTexto && coincidePrecio && coincideOferta) {
            producto.tarjeta.style.display = "";
            visibles++;
        } else {
            producto.tarjeta.style.display = "none";
        }
    });

    ocultarSeccionesVacias();
    mostrarResultado(visibles);
}

function quitarTildes(texto) {
    return texto.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function ocultarSeccionesVacias() {
    const secciones = document.querySelectorAll(".seccion-catalogo");

    // FOR: i < secciones.length
    for (let i = 0; i < secciones.length; i++) {
        const tarjetas = secciones[i].querySelectorAll(".producto");
        let hayVisibles = false;

        // FOR...OF: tarjetas
        for (const tarjeta of tarjetas) {
            // IF (SIMPLE): tarjeta.style.display !== "none"
            if (tarjeta.style.display !== "none") {
                hayVisibles = true;
                break;
            }
        }
        secciones[i].style.display = hayVisibles ? "" : "none";
    }
}

function mostrarResultado(visibles) {
    const resultado = document.getElementById("resultado-busqueda");
    const total = listaProductos.length;

    // IF - ELSE IF - ELSE (MULTIPLE): visibles === 0
    if (visibles === 0) {
        resultado.textContent = "😕 No encontramos productos con esos filtros.";
    } else if (visibles === total) {
        resultado.textContent = "Mostrando los " + total + " productos.";
    } else {
        resultado.textContent = "Mostrando " + visibles + " de " + total + " productos.";
    }
}


/* =====================================================
   ORDENAR LOS PRODUCTOS
   ===================================================== */

function ordenarProductos() {
    const criterio = document.getElementById("ordenar").value;
    const copia = listaProductos.slice();

    copia.sort(function (a, b) {
        // SWITCH - CASE: criterio
        switch (criterio) {
            case "precio-menor":   return a.precio - b.precio;
            case "precio-mayor":   return b.precio - a.precio;
            case "descuento":      return b.descuento - a.descuento;
            case "nombre":         return a.nombre.localeCompare(b.nombre);
            default:               return a.posicionOriginal - b.posicionOriginal;
        }
    });

    // FOREACH: copia
    copia.forEach(function (producto) {
        producto.tarjeta.parentElement.appendChild(producto.tarjeta);
    });
}


/* =====================================================
   LIMPIAR FILTROS
   ===================================================== */

function limpiarFiltros() {
    document.getElementById("buscar").value = "";
    document.getElementById("filtro-precio").value = "todos";
    document.getElementById("ordenar").value = "original";
    document.getElementById("solo-ofertas").checked = false;
    ordenarProductos();
    filtrarProductos();
}


/* =====================================================
   FICHA DE CADA PRODUCTO
   ===================================================== */

function enlazarFichas() {
    // FOREACH: listaProductos
    listaProductos.forEach(function (producto) {
        const imagen = producto.tarjeta.querySelector("img");
        const nombre = producto.tarjeta.querySelector("b");
        const destino = "producto.html?nombre=" + encodeURIComponent(nombre.textContent.trim());

        // FOREACH: [imagen, nombre]
        [imagen, nombre].forEach(function (elemento) {
            elemento.classList.add("enlace-ficha");
            elemento.setAttribute("title", "Ver detalle del producto");
            elemento.addEventListener("click", function () {
                // PROPIEDAD DE NAVEGACION: LOCATION.HREF
                window.location.href = destino;
            });
        });
    });
}

function aplicarBusquedaDeLaDireccion() {
    // PROPIEDAD DE NAVEGACION: LOCATION.SEARCH
    const texto = new URLSearchParams(window.location.search).get("buscar");
    // IF (SIMPLE): texto !== null && texto.trim() !== ""
    if (texto !== null && texto.trim() !== "") {
        document.getElementById("buscar").value = texto.trim();
        const buscadorCabecera = document.getElementById("buscar-cabecera");
        // IF ANIDADO (SIMPLE): buscadorCabecera !== null
        if (buscadorCabecera !== null) {
            buscadorCabecera.value = texto.trim();
        }
        filtrarProductos();
    }
}


/* =====================================================
   CUENTA REGRESIVA DE LAS OFERTAS
   ===================================================== */

function finDeLaSemana() {
    const fin = new Date();
    const diasHastaDomingo = (7 - fin.getDay()) % 7;
    fin.setDate(fin.getDate() + diasHastaDomingo);
    fin.setHours(23, 59, 59, 0);
    return fin;
}

function conCero(numero) {
    return numero < 10 ? "0" + numero : String(numero);
}

function actualizarCuentaOfertas() {
    let restante = Math.max(0, finDeLaSemana() - new Date());

    const dias = Math.floor(restante / 86400000);
    restante %= 86400000;
    const horas = Math.floor(restante / 3600000);
    restante %= 3600000;
    const minutos = Math.floor(restante / 60000);
    const segundos = Math.floor((restante % 60000) / 1000);

    document.getElementById("of-dias").textContent = dias;
    document.getElementById("of-horas").textContent = conCero(horas);
    document.getElementById("of-minutos").textContent = conCero(minutos);
    document.getElementById("of-segundos").textContent = conCero(segundos);

    const caja = document.getElementById("cuenta-ofertas");
    // IF - ELSE (DOBLE): dias === 0 && horas < 12
    if (dias === 0 && horas < 12) {
        caja.classList.add("urgente");
    } else {
        caja.classList.remove("urgente");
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
    iniciarBotonesAgregar();
    iniciarTeclaEscape();

    if (document.getElementById("buscar") === null) {
        return;
    }

    prepararProductos();
    mostrarResultado(listaProductos.length);

    document.getElementById("buscar").addEventListener("input", filtrarProductos);
    document.getElementById("filtro-precio").addEventListener("change", filtrarProductos);
    document.getElementById("solo-ofertas").addEventListener("change", filtrarProductos);
    document.getElementById("ordenar").addEventListener("change", ordenarProductos);
    document.getElementById("boton-limpiar").addEventListener("click", limpiarFiltros);

    enlazarFichas();
    aplicarBusquedaDeLaDireccion();

    actualizarCuentaOfertas();
    setInterval(actualizarCuentaOfertas, 1000);
});
