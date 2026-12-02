/* =====================================================================
   PERFIL.JS - BabyShop
   Mi cuenta: datos del cliente, historial de pedidos con filtros y cierre de sesión.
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

function borrarDato(clave) {
    try {
        localStorage.removeItem(clave);
    } catch (error) {
        console.warn("No se pudo borrar el dato:", error);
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
   EXPRESIONES REGULARES
   ===================================================== */

// CONSTANTES: PATRON_CORREO, PATRON_DNI, PATRON_CELULAR
const PATRON_CORREO  = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PATRON_DNI     = /^\d{8}$/;
const PATRON_CELULAR = /^9\d{8}$/;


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
   PERFIL
   ===================================================== */

function iniciarPerfil() {
    const formulario = document.getElementById("form-perfil");
    if (formulario === null) {
        return;
    }

    formulario.setAttribute("novalidate", "");
    limpiarAlEscribir(formulario);

    const usuario = leerDato(CLAVE_USUARIO, null);
    // IF (SIMPLE): usuario !== null
    if (usuario !== null) {
        const partes = usuario.nombre.split(" ");
        const primerNombre = partes[0];
        const apellido = partes.slice(1).join(" ");

        document.querySelector(".perfil-saludo b").textContent = primerNombre;
        document.querySelector(".perfil-tarjeta h3").textContent = usuario.nombre;
        document.querySelector(".perfil-tarjeta p").textContent = usuario.email;
        document.querySelector(".avatar").textContent = primerNombre.charAt(0).toUpperCase();

        document.getElementById("nombre").value = primerNombre;
        document.getElementById("apellido").value = apellido;
        document.getElementById("correo").value = usuario.email;
    }

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        let valido = true;

        const dni = document.getElementById("dni");
        const telefono = document.getElementById("telefono");
        const correo = document.getElementById("correo");
        const nombre = document.getElementById("nombre");

        // IF (SIMPLE): dni.value !== "" && !PATRON_DNI.test(dni.val…
        if (dni.value !== "" && !PATRON_DNI.test(dni.value)) {
            mostrarError(dni, "El DNI debe tener 8 dígitos.");
            valido = false;
        }
        const celular = telefono.value.replace(/\s/g, "");
        // IF (SIMPLE): celular !== "" && !PATRON_CELULAR.test(celul…
        if (celular !== "" && !PATRON_CELULAR.test(celular)) {
            mostrarError(telefono, "El celular debe tener 9 dígitos y empezar con 9.");
            valido = false;
        }
        // IF (SIMPLE): !PATRON_CORREO.test(correo.value.trim())
        if (!PATRON_CORREO.test(correo.value.trim())) {
            mostrarError(correo, "Escribe un correo válido.");
            valido = false;
        }
        // IF (SIMPLE): nombre.value.trim() === ""
        if (nombre.value.trim() === "") {
            mostrarError(nombre, "El nombre no puede quedar vacío.");
            valido = false;
        }

        if (!valido) {
            return;
        }

        const nombreCompleto = (nombre.value.trim() + " " + document.getElementById("apellido").value.trim()).trim();
        const anterior = leerDato(CLAVE_USUARIO, {});
        guardarDato(CLAVE_USUARIO, {
            nombre: nombreCompleto,
            email: correo.value.trim(),
            edad: anterior.edad || null,
            usoPrimeraCompra: anterior.usoPrimeraCompra || false
        });

        document.querySelector(".perfil-tarjeta h3").textContent = nombreCompleto;
        document.querySelector(".perfil-tarjeta p").textContent = correo.value.trim();
        document.querySelector(".perfil-saludo b").textContent = nombre.value.trim();
        document.querySelector(".avatar").textContent = nombre.value.trim().charAt(0).toUpperCase();

        mostrarAviso("✅ Datos guardados correctamente");
    });

    const salir = document.querySelector(".boton-salir");
    // IF (SIMPLE): salir !== null
    if (salir !== null) {
        salir.addEventListener("click", function (evento) {
            evento.preventDefault();
            // CONFIRMACION: CONFIRM + IF ANIDADO (SIMPLE): confirm("¿Deseas cerrar tu sesión?")
            if (confirm("¿Deseas cerrar tu sesión?")) {
                borrarDato(CLAVE_USUARIO);
                // SALIDA: ALERT
                alert("Sesión cerrada. ¡Vuelve pronto! 👋");
                // PROPIEDAD DE NAVEGACION: LOCATION.HREF
                window.location.href = "login.html";
            }
        });
    }
}


/* =====================================================
   DATOS DE LOS PEDIDOS
   ===================================================== */

// CONSTANTES: CLAVE_PEDIDOS, P_NUMERO, P_FECHA, P_UNIDADES, P_TOTAL, P_ESTADO
const CLAVE_PEDIDOS = "babyshop_pedidos";
const P_NUMERO = 0;
const P_FECHA = 1;
const P_UNIDADES = 2;
const P_TOTAL = 3;
const P_ESTADO = 4;
// ARREGLO UNIDIMENSIONAL: pedidos
let pedidos = [];


/* =====================================================
   LEER LOS PEDIDOS
   ===================================================== */

function textoAFecha(texto) {
    const partes = texto.split("/");
    return new Date(parseInt(partes[2]), parseInt(partes[1]) - 1, parseInt(partes[0]));
}

function fechaATexto(fecha) {
    return fecha.toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function leerPedidosDeLaTabla() {
    // ARREGLO UNIDIMENSIONAL: filas
    const filas = [];
    const cuerpo = document.getElementById("cuerpo-pedidos");

    // FOR...OF: cuerpo.children
    for (const tr of cuerpo.children) {
        const celdas = tr.children;
        filas.push([
            celdas[0].textContent.trim(),
            textoAFecha(celdas[1].textContent.trim()),
            parseInt(celdas[2].textContent),
            convertirPrecio(celdas[3].textContent),
            celdas[4].textContent.trim()
        ]);
    }
    return filas;
}

function leerPedidosGuardados() {
    const guardados = leerDato(CLAVE_PEDIDOS, []);
    return guardados.map(function (pedido) {
        return ["#" + pedido.numero, new Date(pedido.fecha), pedido.unidades, pedido.total, pedido.estado];
    });
}


/* =====================================================
   FILTRAR Y ORDENAR
   ===================================================== */

function claseDeEstado(estado) {
    // SWITCH - CASE: estado
    switch (estado) {
        case "En camino":
            return "en-camino";
        case "Entregado":
            return "entregado";
        case "Cancelado":
            return "cancelado";
        default:
            return "preparacion";
    }
}

function cumpleFiltro(fila, filtro) {
    // SWITCH - CASE: filtro
    switch (filtro) {
        case "preparacion":
            return fila[P_ESTADO] === "En preparación";
        case "camino":
            return fila[P_ESTADO] === "En camino";
        case "entregado":
            return fila[P_ESTADO] === "Entregado";
        case "cancelado":
            return fila[P_ESTADO] === "Cancelado";
        default:
            return true;
    }
}

function vaAntes(a, b, orden) {
    // SWITCH - CASE: orden
    switch (orden) {
        case "antiguos":
            return a[P_FECHA] < b[P_FECHA];
        case "mayor":
            return a[P_TOTAL] > b[P_TOTAL];
        case "menor":
            return a[P_TOTAL] < b[P_TOTAL];
        default:
            return a[P_FECHA] > b[P_FECHA];
    }
}

// OPERACION ORDENAR: ordenarBurbuja
function ordenarBurbuja(lista, orden) {
    const copia = lista.slice();
    // FOR: i < copia.length - 1
    for (let i = 0; i < copia.length - 1; i++) {
        // FOR: j < copia.length - 1 - i
        for (let j = 0; j < copia.length - 1 - i; j++) {
            // IF (SIMPLE): vaAntes(copia[j + 1], copia[j], orden)
            if (vaAntes(copia[j + 1], copia[j], orden)) {
                const auxiliar = copia[j];
                copia[j] = copia[j + 1];
                copia[j + 1] = auxiliar;
            }
        }
    }
    return copia;
}


/* =====================================================
   DIBUJAR LA TABLA
   ===================================================== */

function dibujarPedidos() {
    const filtro = document.getElementById("filtro-estado").value;
    const orden = document.getElementById("orden-pedidos").value;
    const cuerpo = document.getElementById("cuerpo-pedidos");
    const visibles = ordenarBurbuja(pedidos.filter(function (fila) {
        return cumpleFiltro(fila, filtro);
    }), orden);

    cuerpo.innerHTML = "";
    // IF (SIMPLE): visibles.length === 0
    if (visibles.length === 0) {
        cuerpo.innerHTML = "<tr><td colspan='5' class='sin-pedidos'>No tienes pedidos con este estado.</td></tr>";
    }

    let gastado = 0;
    // FOREACH: visibles
    visibles.forEach(function (fila) {
        const tr = document.createElement("tr");
        tr.innerHTML =
            "<td>" + fila[P_NUMERO] + "</td>" +
            "<td>" + fechaATexto(fila[P_FECHA]) + "</td>" +
            "<td>" + fila[P_UNIDADES] + "</td>" +
            "<td><b>" + formatearSoles(fila[P_TOTAL]) + "</b></td>" +
            "<td><span class='estado " + claseDeEstado(fila[P_ESTADO]) + "'>" + fila[P_ESTADO] + "</span></td>";
        cuerpo.appendChild(tr);
        // IF (SIMPLE): fila[P_ESTADO] !== "Cancelado"
        if (fila[P_ESTADO] !== "Cancelado") {
            gastado += fila[P_TOTAL];
        }
    });

    document.getElementById("resumen-pedidos").textContent =
        visibles.length + " pedido(s) · " + formatearSoles(gastado) + " en compras";
}


/* =====================================================
   DETALLE DE LOS PEDIDOS NUEVOS
   ===================================================== */

function agregarDetallesGuardados() {
    const guardados = leerDato(CLAVE_PEDIDOS, []);
    const referencia = document.getElementById("ayuda-detalle");

    // FOREACH: guardados
    guardados.forEach(function (pedido) {
        const detalle = document.createElement("details");
        detalle.className = "pedido";

        let items = "";
        // FOREACH: pedido.items
        pedido.items.forEach(function (item) {
            items += "<li><img src='" + item.imagen + "' alt=''>" +
                "<span>" + item.nombre + " x" + item.cantidad + "</span>" +
                "<b>" + formatearSoles(item.precio * item.cantidad) + "</b></li>";
        });

        const envio = pedido.envio === 0 ? "<span class='gratis'>¡Gratis!</span>" : formatearSoles(pedido.envio);
        detalle.innerHTML =
            "<summary>Pedido #" + pedido.numero + " — " + fechaATexto(new Date(pedido.fecha)) +
            " — <span class='estado preparacion'>" + pedido.estado + "</span></summary>" +
            "<ul class='pedido-items'>" + items + "</ul>" +
            "<p class='pedido-total'>Envío: " + envio + " | Total: <b>" + formatearSoles(pedido.total) +
            "</b> | Coordinamos la entrega al " + pedido.celular + "</p>";

        referencia.insertAdjacentElement("afterend", detalle);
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

    iniciarPerfil();

    pedidos = leerPedidosDeLaTabla().concat(leerPedidosGuardados());
    agregarDetallesGuardados();
    dibujarPedidos();

    document.getElementById("filtro-estado").addEventListener("change", dibujarPedidos);
    document.getElementById("orden-pedidos").addEventListener("change", dibujarPedidos);
});
