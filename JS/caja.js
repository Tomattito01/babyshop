/* =====================================================================
   CAJA.JS - BabyShop
   Punto de venta: búsqueda, venta, cobro, ticket, ventas del día y cierre.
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

function formatearSoles(numero) {
    return "S/ " + numero.toLocaleString("es-PE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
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
   CATÁLOGO
   ===================================================== */

// CONSTANTES: COL_CODIGO, COL_NOMBRE, COL_MARCA, COL_CATEGORIA, COL_IMAGEN, COL_PRE…
const COL_CODIGO = 0;
const COL_NOMBRE = 1;
const COL_MARCA = 2;
const COL_CATEGORIA = 3;
const COL_IMAGEN = 4;
const COL_PRECIO = 5;
const COL_PRECIO_ANTES = 6;
const COL_STOCK = 7;

// ARREGLO BIDIMENSIONAL: CATALOGO
const CATALOGO = [
    ["BS-001", "Coche Paseo Zuri 360°", "INFANTI", "coches", "../IMG/PRODUCTOS/COCHES/CIR.jpg", 659.40, 1099.00, 9],
    ["BS-002", "Coches Travel System F80", "INFANTI", "coches", "../IMG/PRODUCTOS/COCHES/CIGB.jpg", 1189.30, 1699.00, 3],
    ["BS-003", "Coche Bastón Pipa", "INFANTI", "coches", "../IMG/PRODUCTOS/COCHES/CIF.jpg", 399.00, 399.00, 10],
    ["BS-004", "Coche Paseo Nino", "INFANTI", "coches", "../IMG/PRODUCTOS/COCHES/CIG.jpg", 404.10, 449.00, 4],
    ["BS-005", "Coche Paseo Rosé", "INFANTI", "coches", "../IMG/PRODUCTOS/COCHES/InfantiRosado.webp", 809.10, 899.00, 0],
    ["BS-006", "Travel System 360° Negro", "INFANTI", "travel", "../IMG/PRODUCTOS/COCHESCONASIENTO/InfantiNegro360ConAsiento.webp", 1519.20, 1899.00, 5],
    ["BS-007", "Travel System Urban Negro", "INFANTI", "travel", "../IMG/PRODUCTOS/COCHESCONASIENTO/InfantiNegroConAsiento.webp", 1499.00, 1499.00, 12],
    ["BS-008", "Travel System Rosé", "INFANTI", "travel", "../IMG/PRODUCTOS/COCHESCONASIENTO/InfantiRosado.webp", 1169.10, 1299.00, 6],
    ["BS-009", "Silla de Auto Booster Azul", "BABY KIT", "sillas", "../IMG/PRODUCTOS/ASIENTOS/BabyKitSillaAutoAzul.webp", 439.20, 549.00, 13],
    ["BS-010", "Silla de Auto Roja", "BABY KIT", "sillas", "../IMG/PRODUCTOS/ASIENTOS/BabyKitSillaAutoRojo.webp", 459.00, 459.00, 7],
    ["BS-011", "Silla de Auto Rojo y Gris", "BABY KIT", "sillas", "../IMG/PRODUCTOS/ASIENTOS/BabyKitSillaAutoRojoGris.jpg", 359.10, 399.00, 14],
    ["BS-012", "Silla de Auto Rosada", "BABY KIT", "sillas", "../IMG/PRODUCTOS/ASIENTOS/BabyKitSillaAutoRosado.webp", 459.00, 459.00, 0],
    ["BS-013", "Silla de Auto Negro y Azul", "INFANTI", "sillas", "../IMG/PRODUCTOS/ASIENTOS/InfantiSillaAutoNegroAzul.webp", 489.30, 699.00, 2],
    ["BS-014", "Cojín de Lactancia Estampado", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/COJIN/CojinLactancia.jpg", 89.90, 89.90, 9],
    ["BS-015", "Cojín de Lactancia Ballena", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/COJIN/CojinLactancia2.webp", 99.90, 99.90, 3],
    ["BS-016", "Cojín de Lactancia con Respaldo", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/COJIN/CojinLactancia3.webp", 103.92, 129.90, 10],
    ["BS-017", "Cojín de Lactancia Animalitos", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/COJIN/CojinLactancia4.webp", 79.90, 79.90, 4],
    ["BS-018", "Cojín de Lactancia Blanco", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/COJIN/CojinLactanciaBlanco.webp", 69.90, 69.90, 0],
    ["BS-019", "Extractor de Leche Eléctrico", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/EXTRACTOR/ExtractorElectrico.webp", 249.00, 249.00, 5],
    ["BS-020", "Extractor Eléctrico Doble", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/EXTRACTOR/ExtractorElectrico1.webp", 413.10, 459.00, 12],
    ["BS-021", "Extractor Manos Libres", "MOMCOZY", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/EXTRACTOR/ExtractorElectricoManosLibres.webp", 599.00, 599.00, 6],
    ["BS-022", "Extractor de Leche Manual", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/EXTRACTOR/ExtractorManual.webp", 89.90, 89.90, 0],
    ["BS-023", "Colchón de Cuna Viscoelástico", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/ColchonCunaViscoelastic.webp", 299.00, 299.00, 7],
    ["BS-024", "Corral Illusion", "JOIE", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CorralIllusionJoie.webp", 439.20, 549.00, 14],
    ["BS-025", "Cuna Colecho Corral", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaColechaCorral.webp", 399.00, 399.00, 8],
    ["BS-026", "Cuna Colecho Magic", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaColechaMagic.webp", 629.10, 699.00, 2],
    ["BS-027", "Cuna Convertible Blanca", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaConvertible.webp", 1199.00, 1199.00, 9],
    ["BS-028", "Cuna Corral Gris", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaCorralBlanco.webp", 349.00, 349.00, 0],
    ["BS-029", "Cuna Corral Circus Azul", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaCorralCircusAzul.webp", 379.00, 379.00, 10],
    ["BS-030", "Cuna Corral con Mosquitero", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaCorralRosado.webp", 279.20, 349.00, 4],
    ["BS-031", "Mecedora con Otomana", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/MecedoraOttoma.webp", 1299.00, 1299.00, 11],
    ["BS-032", "Pañales Natural Care M x60", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesM.jpg", 59.90, 59.90, 5],
    ["BS-033", "Pañales Dermacare G x48", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesG.jpg", 64.90, 64.90, 12],
    ["BS-034", "Pañales Dermacare XG x38", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesXG.jpg", 64.90, 64.90, 6],
    ["BS-035", "Pañales Soft Comfort XXG x74", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesXXG.jpg", 80.91, 89.90, 13],
    ["BS-036", "Pañales Soft Comfort XXXG", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesXXXG.jpg", 89.90, 89.90, 7],
    ["BS-037", "Toallitas Húmedas x80", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasHuggies.webp", 12.90, 12.90, 14],
    ["BS-038", "Toallitas Húmedas x240", "NINET", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasNinet.webp", 23.92, 29.90, 8],
    ["BS-039", "Toallitas Húmedas Barbie x25", "BARBIE", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasBarbie.webp", 6.90, 6.90, 2],
    ["BS-040", "Toallitas Húmedas Bob Esponja x25", "BOB ESPONJA", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasBobEsponja.webp", 6.90, 6.90, 9],
    ["BS-041", "Toallitas Húmedas Stitch x25", "STITCH", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasStitch.webp", 6.90, 6.90, 0],
    ["BS-042", "Toallitas Húmedas Stitch Pack x2", "STITCH", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasStitch1.webp", 12.90, 12.90, 10],
    ["BS-043", "Arco Musical para Coche", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteArcoMusical.webp", 79.90, 79.90, 4],
    ["BS-044", "Gimnasio Musical con Piano", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteGimnasioMusical.webp", 159.90, 159.90, 11],
    ["BS-045", "Gimnasio Musical 5 en 1", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteGimnasioMusical1.webp", 159.92, 199.90, 5],
    ["BS-046", "Gimnasio Musical con Luces", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteGimnasioMusicalLuces.webp", 179.90, 179.90, 12],
    ["BS-047", "Gimnasio Musical Rosado", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteGimnasioMusicalRosado.webp", 169.90, 169.90, 0],
    ["BS-048", "Sonajero Colgante", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteSonajero.webp", 49.90, 49.90, 13]
];


/* =====================================================
   DATOS DE LA CAJA
   ===================================================== */

// CONSTANTES: CLAVE_CAJA, CLAVE_VENTAS, TASA_IGV, DESCUENTO_MAXIMO, V_CODIGO, V_NOM…
const CLAVE_CAJA = "babyshop_caja_sesion";
const CLAVE_VENTAS = "babyshop_caja_ventas";
const TASA_IGV = 0.18;
const DESCUENTO_MAXIMO = 50;
const V_CODIGO = 0;
const V_NOMBRE = 1;
const V_PRECIO = 2;
const V_CANTIDAD = 3;
const CLAVE_INVENTARIO = "babyshop_caja_inventario";
const IMAGEN_SIN_FOTO = "../IMG/LOGO/favicon.svg";
// VARIABLES (LET): inventario, sesion, ventas, ventaActual, productosVisibles
let inventario = leerDato(CLAVE_INVENTARIO, null) || CATALOGO.map(function (fila) { return fila.slice(); });
let sesion = leerDato(CLAVE_CAJA, null);
let ventas = leerDato(CLAVE_VENTAS, []);
// ARREGLO UNIDIMENSIONAL: ventaActual
let ventaActual = [];
// ARREGLO UNIDIMENSIONAL: productosVisibles
let productosVisibles = [];


/* =====================================================
   APERTURA DE CAJA
   ===================================================== */

function mostrarPantalla() {
    const abierta = sesion !== null;
    document.getElementById("apertura").hidden = abierta;
    document.getElementById("pos").hidden = !abierta;
    document.getElementById("boton-cierre").disabled = !abierta;
    document.getElementById("boton-vista").disabled = !abierta;
    document.getElementById("inventario").hidden = true;
    document.getElementById("boton-vista").textContent = "📦 Inventario";
    document.getElementById("caja-cajero").textContent = abierta ? "👤 " + sesion.cajero : "Caja cerrada";

    // IF - ELSE (DOBLE): abierta
    if (abierta) {
        filtrarProductos();
        dibujarVenta();
        dibujarHistorial();
        document.getElementById("buscar-producto").focus();
    } else {
        document.getElementById("cajero").focus();
    }
}

function abrirCaja(evento) {
    evento.preventDefault();
    const nombre = document.getElementById("cajero").value.trim();
    const monto = parseFloat(document.getElementById("monto-inicial").value);

    // IF (SIMPLE): nombre.length < 3
    if (nombre.length < 3) {
        // SALIDA: ALERT
        alert("Escribe el nombre del cajero.");
        return;
    }
    // IF (SIMPLE): isNaN(monto) || monto < 0
    if (isNaN(monto) || monto < 0) {
        // SALIDA: ALERT
        alert("El monto inicial no es válido.");
        return;
    }

    sesion = { cajero: nombre, montoInicial: monto, apertura: new Date().toISOString() };
    ventas = [];
    guardarDato(CLAVE_CAJA, sesion);
    guardarDato(CLAVE_VENTAS, ventas);
    mostrarPantalla();
    mostrarAviso("✅ Caja abierta por " + nombre);
}


/* =====================================================
   PRODUCTOS
   ===================================================== */

function stockDisponible(fila) {
    // OBJETO: new Venta
    const venta = new Venta(ventaActual);
    return fila[COL_STOCK] - venta.cantidadDe(fila[COL_CODIGO]);
}

function quitarTildes(texto) {
    return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// OPERACION ORDENAR: ordenarBurbuja
function ordenarBurbuja(lista, columna) {
    const copia = lista.slice();
    // FOR: i < copia.length - 1
    for (let i = 0; i < copia.length - 1; i++) {
        // FOR: j < copia.length - 1 - i
        for (let j = 0; j < copia.length - 1 - i; j++) {
            let a = copia[j][columna];
            let b = copia[j + 1][columna];
            // IF (SIMPLE): typeof a === "string"
            if (typeof a === "string") {
                a = quitarTildes(a);
                b = quitarTildes(b);
            }
            // IF (SIMPLE): a > b
            if (a > b) {
                const auxiliar = copia[j];
                copia[j] = copia[j + 1];
                copia[j + 1] = auxiliar;
            }
        }
    }
    return copia;
}

// OPERACION BUSCAR: filtrarProductos
function filtrarProductos() {
    const texto = quitarTildes(document.getElementById("buscar-producto").value.trim());
    const orden = document.getElementById("orden-productos").value;

    let resultado = inventario.filter(function (fila) {
        return texto === "" ||
            quitarTildes(fila[COL_CODIGO]).includes(texto) ||
            quitarTildes(fila[COL_NOMBRE]).includes(texto) ||
            quitarTildes(fila[COL_MARCA]).includes(texto);
    });

    // SWITCH - CASE: orden
    switch (orden) {
        case "nombre":
            resultado = ordenarBurbuja(resultado, COL_NOMBRE);
            break;
        case "precio":
            resultado = ordenarBurbuja(resultado, COL_PRECIO);
            break;
        default:
            resultado = ordenarBurbuja(resultado, COL_CODIGO);
    }

    productosVisibles = resultado;
    dibujarProductos();
}

// OPERACION MOSTRAR: dibujarProductos
function dibujarProductos() {
    const cuerpo = document.getElementById("lista-productos");
    cuerpo.innerHTML = "";

    // IF (SIMPLE): productosVisibles.length === 0
    if (productosVisibles.length === 0) {
        cuerpo.innerHTML = "<tr><td colspan='5' class='vacio'>No se encontraron productos.</td></tr>";
        return;
    }

    // FOREACH: productosVisibles
    productosVisibles.forEach(function (fila) {
        const stock = stockDisponible(fila);
        const tr = document.createElement("tr");
        tr.innerHTML =
            "<td>" + fila[COL_CODIGO] + "</td>" +
            "<td>" + fila[COL_NOMBRE] + "</td>" +
            "<td>" + formatearSoles(fila[COL_PRECIO]) + "</td>" +
            "<td class='" + (stock <= 0 ? "sin-stock" : stock <= 3 ? "poco-stock" : "") + "'>" + stock + "</td>" +
            "<td><button type='button' class='boton-mas' aria-label='Agregar " + fila[COL_NOMBRE] + "'>+</button></td>";

        const boton = tr.lastElementChild.firstElementChild;
        // IF (SIMPLE): stock <= 0
        if (stock <= 0) {
            boton.setAttribute("disabled", "");
        }
        boton.addEventListener("click", function () {
            agregarALaVenta(fila);
        });
        cuerpo.appendChild(tr);
    });
}


/* =====================================================
   CLASE VENTA
   El detalle es un arreglo bidimensional:
   cada fila = [codigo, nombre, precio, cantidad]
   ===================================================== */

// CLASE: Venta
class Venta {
    // CONSTRUCTOR DE LA CLASE Venta
    constructor(detalle) {
        this.detalle = detalle;
    }

    // METODO DE LA CLASE Venta: estaVacia
    estaVacia() {
        return this.detalle.length === 0;
    }

    // METODO DE LA CLASE Venta: posicionDe
    posicionDe(codigo) {
        // FOR: i < this.detalle.length
        for (let i = 0; i < this.detalle.length; i++) {
            if (this.detalle[i][V_CODIGO] === codigo) {
                return i;
            }
        }
        return -1;
    }

    // METODO DE LA CLASE Venta: cantidadDe
    cantidadDe(codigo) {
        const posicion = this.posicionDe(codigo);
        return posicion === -1 ? 0 : this.detalle[posicion][V_CANTIDAD];
    }

    // METODO DE LA CLASE Venta: agregar
    agregar(producto) {
        const posicion = this.posicionDe(producto.codigo);
        // IF - ELSE (DOBLE): posicion === -1
        if (posicion === -1) {
            this.detalle.push([producto.codigo, producto.nombre, producto.precio, 1]);
        } else {
            this.detalle[posicion][V_CANTIDAD]++;
        }
    }

    // METODO DE LA CLASE Venta: cambiarCantidad
    cambiarCantidad(posicion, cambio) {
        this.detalle[posicion][V_CANTIDAD] += cambio;
        // IF (SIMPLE): this.detalle[posicion][V_CANTIDAD] <= 0
        if (this.detalle[posicion][V_CANTIDAD] <= 0) {
            this.detalle.splice(posicion, 1);
        }
    }

    // METODO DE LA CLASE Venta: importeDeFila
    importeDeFila(posicion) {
        return this.detalle[posicion][V_PRECIO] * this.detalle[posicion][V_CANTIDAD];
    }

    // METODO DE LA CLASE Venta: totalUnidades
    totalUnidades() {
        let unidades = 0;
        // FOR...OF: this.detalle
        for (const item of this.detalle) {
            unidades += item[V_CANTIDAD];
        }
        return unidades;
    }

    // METODO DE LA CLASE Venta: subtotal
    subtotal() {
        let suma = 0;
        // FOR: i < this.detalle.length
        for (let i = 0; i < this.detalle.length; i++) {
            suma += this.importeDeFila(i);
        }
        return suma;
    }

    // METODO ESTATICO DE LA CLASE Venta: porcentajeValido
    static porcentajeValido(porcentaje) {
        // IF - ELSE IF (MULTIPLE): isNaN(porcentaje) || porcentaje < 0
        if (isNaN(porcentaje) || porcentaje < 0) {
            return 0;
        } else if (porcentaje > DESCUENTO_MAXIMO) {
            return DESCUENTO_MAXIMO;
        }
        return porcentaje;
    }

    // METODO DE LA CLASE Venta: descuento
    descuento(porcentaje) {
        return this.subtotal() * Venta.porcentajeValido(porcentaje) / 100;
    }

    // METODO DE LA CLASE Venta: total
    total(porcentaje) {
        return this.subtotal() - this.descuento(porcentaje);
    }

    // METODO DE LA CLASE Venta: operacionGravada
    operacionGravada(porcentaje) {
        return this.total(porcentaje) / (1 + TASA_IGV);
    }

    // METODO DE LA CLASE Venta: igv
    igv(porcentaje) {
        return this.total(porcentaje) - this.operacionGravada(porcentaje);
    }

    // METODO DE LA CLASE Venta: vuelto
    vuelto(recibido, porcentaje) {
        return recibido - this.total(porcentaje);
    }
}


/* =====================================================
   VENTA ACTUAL
   ===================================================== */

// OPERACION INSERTAR: agregarALaVenta
function agregarALaVenta(fila) {
    // IF (SIMPLE): stockDisponible(fila) <= 0
    if (stockDisponible(fila) <= 0) {
        mostrarAviso("Sin stock de " + fila[COL_NOMBRE]);
        return;
    }

    // OBJETO: new Venta
    const venta = new Venta(ventaActual);
    venta.agregar(Producto.desdeFila(fila));

    dibujarVenta();
    dibujarProductos();
}

// OPERACION EDITAR: cambiarCantidad
function cambiarCantidad(posicion, cambio) {
    const item = ventaActual[posicion];
    const fila = inventario.find(function (f) { return f[COL_CODIGO] === item[V_CODIGO]; });

    // IF (SIMPLE): cambio > 0 && stockDisponible(fila) <= 0
    if (cambio > 0 && stockDisponible(fila) <= 0) {
        mostrarAviso("No hay más stock de este producto");
        return;
    }

    // OBJETO: new Venta
    const venta = new Venta(ventaActual);
    venta.cambiarCantidad(posicion, cambio);
    dibujarVenta();
    dibujarProductos();
}

function calcularTotales() {
    // OBJETO: new Venta
    const venta = new Venta(ventaActual);
    const porcentaje = Venta.porcentajeValido(parseFloat(document.getElementById("descuento").value) || 0);

    return {
        subtotal: venta.subtotal(),
        porcentaje: porcentaje,
        descuento: venta.descuento(porcentaje),
        gravada: venta.operacionGravada(porcentaje),
        igv: venta.igv(porcentaje),
        total: venta.total(porcentaje),
        unidades: venta.totalUnidades()
    };
}

// OPERACION MOSTRAR: dibujarVenta
function dibujarVenta() {
    // OBJETO: new Venta
    const venta = new Venta(ventaActual);
    const cuerpo = document.getElementById("detalle-venta");
    cuerpo.innerHTML = "";

    // IF (SIMPLE): ventaActual.length === 0
    if (ventaActual.length === 0) {
        cuerpo.innerHTML = "<tr><td colspan='5' class='vacio'>Agrega productos desde la lista.</td></tr>";
    }

    // FOREACH: ventaActual
    ventaActual.forEach(function (item, posicion) {
        const tr = document.createElement("tr");
        tr.innerHTML =
            "<td>" + item[V_NOMBRE] + "</td>" +
            "<td class='cantidad-pos'><button type='button' data-cambio='-1'>&minus;</button> " + item[V_CANTIDAD] +
            " <button type='button' data-cambio='1'>+</button></td>" +
            "<td>" + formatearSoles(item[V_PRECIO]) + "</td>" +
            "<td>" + formatearSoles(venta.importeDeFila(posicion)) + "</td>" +
            "<td><button type='button' class='boton-quitar' aria-label='Quitar'>&#10005;</button></td>";

        // FOREACH: tr.querySelectorAll("[data-cambio]…
        tr.querySelectorAll("[data-cambio]").forEach(function (boton) {
            boton.addEventListener("click", function () {
                cambiarCantidad(posicion, parseInt(boton.getAttribute("data-cambio")));
            });
        });
        tr.querySelector(".boton-quitar").addEventListener("click", function () {
            cambiarCantidad(posicion, -item[V_CANTIDAD]);
        });
        cuerpo.appendChild(tr);
    });

    const t = calcularTotales();
    document.getElementById("op-gravada").textContent = formatearSoles(t.gravada);
    document.getElementById("igv").textContent = formatearSoles(t.igv);
    document.getElementById("monto-descuento").textContent = "- " + formatearSoles(t.descuento);
    document.getElementById("total").textContent = formatearSoles(t.total);
    document.getElementById("numero-ticket").textContent = numeroTicket(ventas.length + 1);
    calcularVuelto();
}

function calcularVuelto() {
    // OBJETO: new Venta
    const venta = new Venta(ventaActual);
    const porcentaje = calcularTotales().porcentaje;
    const recibido = parseFloat(document.getElementById("recibido").value) || 0;
    const vuelto = venta.vuelto(recibido, porcentaje);
    const texto = document.getElementById("vuelto");
    texto.textContent = vuelto >= 0 ? formatearSoles(vuelto) : "Falta " + formatearSoles(-vuelto);
    texto.className = vuelto >= 0 ? "" : "falta";
}

function cambiarFormaPago() {
    const forma = document.getElementById("forma-pago").value;
    document.getElementById("bloque-efectivo").hidden = forma !== "efectivo";
}

function cancelarVenta() {
    if (ventaActual.length === 0) {
        return;
    }
    // CONFIRMACION: CONFIRM + IF (SIMPLE): confirm("¿Cancelar la venta actual?")
    if (confirm("¿Cancelar la venta actual?")) {
        ventaActual = [];
        document.getElementById("descuento").value = 0;
        document.getElementById("recibido").value = "";
        dibujarVenta();
        dibujarProductos();
    }
}


/* =====================================================
   COBRAR Y TICKET
   ===================================================== */

function numeroTicket(numero) {
    return "T-" + String(numero).padStart(5, "0");
}

function nombreFormaPago(forma) {
    // SWITCH - CASE: forma
    switch (forma) {
        case "efectivo":
            return "Efectivo";
        case "yape":
            return "Yape";
        case "plin":
            return "Plin";
        case "tarjeta":
            return "Tarjeta";
        default:
            return "Otro";
    }
}

function cobrar() {
    // OBJETO: new Venta + IF (SIMPLE): new Venta(ventaActual).estaVacia()
    if (new Venta(ventaActual).estaVacia()) {
        // SALIDA: ALERT
        alert("La venta está vacía.");
        return;
    }

    const t = calcularTotales();
    const forma = document.getElementById("forma-pago").value;
    let recibido = t.total;

    // IF (SIMPLE): forma === "efectivo"
    if (forma === "efectivo") {
        recibido = parseFloat(document.getElementById("recibido").value);
        // IF ANIDADO (SIMPLE): isNaN(recibido) || recibido < t.total
        if (isNaN(recibido) || recibido < t.total) {
            // SALIDA: ALERT
            alert("El monto recibido no alcanza para pagar " + formatearSoles(t.total) + ".");
            document.getElementById("recibido").focus();
            return;
        }
    }

    // CONFIRMACION: CONFIRM
    if (!confirm("¿Confirmar cobro de " + formatearSoles(t.total) + " con " + nombreFormaPago(forma) + "?")) {
        return;
    }

    const venta = {
        ticket: numeroTicket(ventas.length + 1),
        fecha: new Date().toISOString(),
        detalle: ventaActual.map(function (item) { return item.slice(); }),
        forma: forma,
        descuento: t.descuento,
        total: t.total,
        recibido: recibido
    };

    // FOREACH: ventaActual
    ventaActual.forEach(function (item) {
        const posicion = posicionEnInventario(item[V_CODIGO]);
        // IF (SIMPLE): posicion !== -1
        if (posicion !== -1) {
            inventario[posicion][COL_STOCK] -= item[V_CANTIDAD];
        }
    });

    ventas.push(venta);
    guardarDato(CLAVE_VENTAS, ventas);
    guardarInventario();

    mostrarTicket(venta, t);

    ventaActual = [];
    document.getElementById("descuento").value = 0;
    document.getElementById("recibido").value = "";
    dibujarVenta();
    filtrarProductos();
    dibujarHistorial();
}

// OPERACION MOSTRAR: mostrarTicket
function mostrarTicket(venta, t) {
    let filas = "";
    // FOREACH: venta.detalle
    venta.detalle.forEach(function (item) {
        filas += "<tr><td>" + item[V_CANTIDAD] + " x " + item[V_NOMBRE] + "</td><td>" +
            formatearSoles(item[V_PRECIO] * item[V_CANTIDAD]) + "</td></tr>";
    });

    const hora = new Date(venta.fecha).toLocaleString("es-PE");
    let pie = "<tr><td>Pago: " + nombreFormaPago(venta.forma) + "</td><td>" + formatearSoles(venta.recibido) + "</td></tr>";
    // IF (SIMPLE): venta.forma === "efectivo"
    if (venta.forma === "efectivo") {
        pie += "<tr><td>Vuelto</td><td>" + formatearSoles(venta.recibido - venta.total) + "</td></tr>";
    }

    abrirVentana(
        "🧾 Venta registrada",
        "<div class='ticket'>" +
            "<p class='ticket-centro'><b>BabyShop</b><br>Jacobo Hunter - Arequipa<br>" + venta.ticket + " · " + hora + "<br>Cajero: " + sesion.cajero + "</p>" +
            "<table>" + filas +
            "<tr class='linea'><td>Subtotal</td><td>" + formatearSoles(t.subtotal) + "</td></tr>" +
            (t.descuento > 0 ? "<tr><td>Descuento " + t.porcentaje + "%</td><td>- " + formatearSoles(t.descuento) + "</td></tr>" : "") +
            "<tr><td>Op. gravada</td><td>" + formatearSoles(t.gravada) + "</td></tr>" +
            "<tr><td>IGV 18%</td><td>" + formatearSoles(t.igv) + "</td></tr>" +
            "<tr class='ticket-total'><td>TOTAL</td><td>" + formatearSoles(venta.total) + "</td></tr>" +
            pie + "</table>" +
            "<p class='ticket-centro'>Ticket interno, no válido como comprobante de pago.<br>¡Gracias por su compra!</p>" +
        "</div>",
        [
            { texto: "Imprimir", clase: "secundario", accion: function () { window.print(); } },
            { texto: "Nueva venta", clase: "principal" }
        ]
    );
}


/* =====================================================
   VENTAS DEL DÍA
   ===================================================== */

function resumenPorFormaPago() {
    const resumen = { efectivo: 0, yape: 0, plin: 0, tarjeta: 0 };
    let total = 0;
    let unidades = 0;

    // FOREACH: ventas
    ventas.forEach(function (venta) {
        resumen[venta.forma] += venta.total;
        total += venta.total;
        // FOREACH: venta.detalle
        venta.detalle.forEach(function (item) {
            unidades += item[V_CANTIDAD];
        });
    });

    return { porForma: resumen, total: total, unidades: unidades };
}

// OPERACION MOSTRAR: dibujarHistorial
function dibujarHistorial() {
    const cuerpo = document.getElementById("historial");
    cuerpo.innerHTML = "";

    // IF (SIMPLE): ventas.length === 0
    if (ventas.length === 0) {
        cuerpo.innerHTML = "<tr><td colspan='5' class='vacio'>Todavía no hay ventas.</td></tr>";
    }

    // FOR: i >= 0
    for (let i = ventas.length - 1; i >= 0; i--) {
        const venta = ventas[i];
        let unidades = 0;
        // FOREACH: venta.detalle
        venta.detalle.forEach(function (item) { unidades += item[V_CANTIDAD]; });

        const tr = document.createElement("tr");
        tr.innerHTML =
            "<td>" + venta.ticket + "</td>" +
            "<td>" + new Date(venta.fecha).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }) + "</td>" +
            "<td>" + unidades + "</td>" +
            "<td>" + nombreFormaPago(venta.forma) + "</td>" +
            "<td>" + formatearSoles(venta.total) + "</td>";
        cuerpo.appendChild(tr);
    }

    const r = resumenPorFormaPago();
    document.getElementById("resumen-dia").innerHTML =
        "<div><span>Ventas</span><b>" + ventas.length + "</b></div>" +
        "<div><span>Unidades</span><b>" + r.unidades + "</b></div>" +
        "<div><span>Total vendido</span><b>" + formatearSoles(r.total) + "</b></div>" +
        "<div><span>Efectivo en caja</span><b>" + formatearSoles(sesion.montoInicial + r.porForma.efectivo) + "</b></div>";
}

function exportarCSV() {
    // IF (SIMPLE): ventas.length === 0
    if (ventas.length === 0) {
        // SALIDA: ALERT
        alert("No hay ventas para exportar.");
        return;
    }

    // ARREGLO BIDIMENSIONAL: filas
    const filas = [["Ticket", "Fecha", "Hora", "Codigo", "Producto", "Cantidad", "Precio", "Importe", "Forma de pago"]];
    // FOREACH: ventas
    ventas.forEach(function (venta) {
        const fecha = new Date(venta.fecha);
        // FOREACH: venta.detalle
        venta.detalle.forEach(function (item) {
            filas.push([
                venta.ticket,
                fecha.toLocaleDateString("es-PE"),
                fecha.toLocaleTimeString("es-PE"),
                item[V_CODIGO],
                item[V_NOMBRE],
                item[V_CANTIDAD],
                item[V_PRECIO].toFixed(2),
                (item[V_PRECIO] * item[V_CANTIDAD]).toFixed(2),
                nombreFormaPago(venta.forma)
            ]);
        });
    });

    const texto = filas.map(function (fila) {
        return fila.map(function (valor) {
            return '"' + String(valor).replace(/"/g, '""') + '"';
        }).join(";");
    }).join("\r\n");

    const archivo = new Blob(["﻿" + texto], { type: "text/csv;charset=utf-8" });
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(archivo);
    const hoy = new Date();
    const fecha = hoy.getFullYear() + "-" + String(hoy.getMonth() + 1).padStart(2, "0") + "-" + String(hoy.getDate()).padStart(2, "0");
    enlace.download = "ventas-babyshop-" + fecha + ".csv";
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
}


/* =====================================================
   CIERRE DE CAJA
   ===================================================== */

function cierreDeCaja() {
    if (sesion === null) {
        return;
    }
    // IF (SIMPLE): ventaActual.length > 0
    if (ventaActual.length > 0) {
        // SALIDA: ALERT
        alert("Termina o cancela la venta actual antes del cierre.");
        return;
    }

    const r = resumenPorFormaPago();
    abrirVentana(
        "📊 Cierre de caja",
        "<table class='tabla-cierre'>" +
            "<tr><td>Cajero</td><td>" + sesion.cajero + "</td></tr>" +
            "<tr><td>Monto inicial</td><td>" + formatearSoles(sesion.montoInicial) + "</td></tr>" +
            "<tr><td>Ventas realizadas</td><td>" + ventas.length + "</td></tr>" +
            "<tr><td>Efectivo</td><td>" + formatearSoles(r.porForma.efectivo) + "</td></tr>" +
            "<tr><td>Yape</td><td>" + formatearSoles(r.porForma.yape) + "</td></tr>" +
            "<tr><td>Plin</td><td>" + formatearSoles(r.porForma.plin) + "</td></tr>" +
            "<tr><td>Tarjeta</td><td>" + formatearSoles(r.porForma.tarjeta) + "</td></tr>" +
            "<tr class='ticket-total'><td>Total vendido</td><td>" + formatearSoles(r.total) + "</td></tr>" +
            "<tr><td>Efectivo esperado en caja</td><td>" + formatearSoles(sesion.montoInicial + r.porForma.efectivo) + "</td></tr>" +
        "</table>",
        [
            { texto: "Exportar ventas", clase: "secundario", accion: exportarCSV },
            {
                texto: "Cerrar caja",
                clase: "principal",
                accion: function () {
                    // CONFIRMACION: CONFIRM + IF (SIMPLE): confirm("¿Cerrar la caja? Exporta las ventas…
                    if (confirm("¿Cerrar la caja? Exporta las ventas antes si las necesitas.")) {
                        sesion = null;
                        borrarDato(CLAVE_CAJA);
                        cerrarVentana();
                        mostrarPantalla();
                        mostrarAviso("Caja cerrada correctamente");
                    }
                }
            }
        ]
    );
}


/* =====================================================
   INVENTARIO: CLASE PRODUCTO
   ===================================================== */

// CLASE: Producto
class Producto {
    // CONSTRUCTOR DE LA CLASE Producto
    constructor(codigo, nombre, marca, categoria, imagen, precio, precioAntes, stock) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.marca = marca;
        this.categoria = categoria;
        this.imagen = imagen;
        this.precio = precio;
        this.precioAntes = precioAntes;
        this.stock = stock;
    }

    // METODO DE LA CLASE Producto: ahorro
    ahorro() {
        return this.precioAntes > this.precio ? this.precioAntes - this.precio : 0;
    }

    // METODO DE LA CLASE Producto: porcentajeDescuento
    porcentajeDescuento() {
        if (this.precioAntes <= this.precio) {
            return 0;
        }
        return Math.round(this.ahorro() / this.precioAntes * 100);
    }

    // METODO DE LA CLASE Producto: subtotal
    subtotal(cantidad) {
        return this.precio * cantidad;
    }

    // METODO DE LA CLASE Producto: valorEnStock
    valorEnStock() {
        return this.subtotal(this.stock);
    }

    // METODO DE LA CLASE Producto: estaAgotado
    estaAgotado() {
        return this.stock <= 0;
    }

    // METODO DE LA CLASE Producto: tienePocoStock
    tienePocoStock() {
        return this.stock > 0 && this.stock <= 3;
    }

    // METODO DE LA CLASE Producto: aFila
    aFila() {
        return [this.codigo, this.nombre, this.marca, this.categoria, this.imagen,
            this.precio, this.precioAntes, this.stock];
    }

    // METODO ESTATICO DE LA CLASE Producto: desdeFila
    static desdeFila(fila) {
        // OBJETO: new Producto
        return new Producto(fila[COL_CODIGO], fila[COL_NOMBRE], fila[COL_MARCA], fila[COL_CATEGORIA],
            fila[COL_IMAGEN], fila[COL_PRECIO], fila[COL_PRECIO_ANTES], fila[COL_STOCK]);
    }
}

// VARIABLE (LET): codigoEnEdicion
let codigoEnEdicion = null;

function siguienteCodigo() {
    let mayor = 0;
    // FOR...OF: inventario
    for (const fila of inventario) {
        const numero = parseInt(fila[COL_CODIGO].replace("BS-", ""));
        // IF (SIMPLE): numero > mayor
        if (numero > mayor) {
            mayor = numero;
        }
    }
    return "BS-" + String(mayor + 1).padStart(3, "0");
}

function guardarInventario() {
    guardarDato(CLAVE_INVENTARIO, inventario);
}

// OPERACION BUSCAR: posicionEnInventario
function posicionEnInventario(codigo) {
    // FOR: i < inventario.length
    for (let i = 0; i < inventario.length; i++) {
        if (inventario[i][COL_CODIGO] === codigo) {
            return i;
        }
    }
    return -1;
}


/* =====================================================
   INVENTARIO: FORMULARIO
   ===================================================== */

function limpiarFormularioInventario() {
    document.getElementById("form-inventario").reset();
    codigoEnEdicion = null;
    document.getElementById("inv-codigo").value = siguienteCodigo();
    document.getElementById("boton-guardar-inv").textContent = "Agregar producto";
}

function leerProductoDelFormulario() {
    const nombre = document.getElementById("inv-nombre").value.trim();
    const marca = document.getElementById("inv-marca").value.trim().toUpperCase();
    const precio = parseFloat(document.getElementById("inv-precio").value);
    let antes = parseFloat(document.getElementById("inv-antes").value);
    const stock = parseInt(document.getElementById("inv-stock").value);

    // IF (SIMPLE): nombre.length < 3
    if (nombre.length < 3) {
        // SALIDA: ALERT
        alert("Escribe el nombre del producto (mínimo 3 letras).");
        return null;
    }
    // IF (SIMPLE): marca === ""
    if (marca === "") {
        // SALIDA: ALERT
        alert("Escribe la marca del producto.");
        return null;
    }
    // IF (SIMPLE): isNaN(precio) || precio <= 0
    if (isNaN(precio) || precio <= 0) {
        // SALIDA: ALERT
        alert("El precio de venta debe ser mayor que cero.");
        return null;
    }
    // IF (SIMPLE): isNaN(antes) || antes < precio
    if (isNaN(antes) || antes < precio) {
        antes = precio;
    }
    // IF (SIMPLE): isNaN(stock) || stock < 0
    if (isNaN(stock) || stock < 0) {
        // SALIDA: ALERT
        alert("El stock debe ser un número entero mayor o igual a cero.");
        return null;
    }

    let imagen = IMAGEN_SIN_FOTO;
    // IF (SIMPLE): codigoEnEdicion !== null
    if (codigoEnEdicion !== null) {
        imagen = inventario[posicionEnInventario(codigoEnEdicion)][COL_IMAGEN];
    }

    // OBJETO: new Producto
    return new Producto(
        document.getElementById("inv-codigo").value,
        nombre,
        marca,
        document.getElementById("inv-categoria").value,
        imagen,
        Math.round(precio * 100) / 100,
        Math.round(antes * 100) / 100,
        stock
    );
}

// OPERACION INSERTAR: guardarProducto
function guardarProducto(evento) {
    evento.preventDefault();
    const producto = leerProductoDelFormulario();
    if (producto === null) {
        return;
    }

    // IF - ELSE (DOBLE): codigoEnEdicion === null
    if (codigoEnEdicion === null) {
        inventario.push(producto.aFila());
        mostrarAviso("✅ " + producto.nombre + " agregado al inventario");
    } else {
        inventario[posicionEnInventario(codigoEnEdicion)] = producto.aFila();
        mostrarAviso("✏️ " + producto.nombre + " actualizado");
    }

    guardarInventario();
    limpiarFormularioInventario();
    dibujarInventario();
    filtrarProductos();
}

// OPERACION EDITAR: editarProducto
function editarProducto(codigo) {
    const producto = Producto.desdeFila(inventario[posicionEnInventario(codigo)]);
    codigoEnEdicion = codigo;

    document.getElementById("inv-codigo").value = producto.codigo;
    document.getElementById("inv-nombre").value = producto.nombre;
    document.getElementById("inv-marca").value = producto.marca;
    document.getElementById("inv-categoria").value = producto.categoria;
    document.getElementById("inv-precio").value = producto.precio;
    document.getElementById("inv-antes").value = producto.precioAntes;
    document.getElementById("inv-stock").value = producto.stock;
    document.getElementById("boton-guardar-inv").textContent = "Guardar cambios";
    document.getElementById("inv-nombre").focus();
}

// OPERACION ELIMINAR: eliminarProducto
function eliminarProducto(codigo) {
    // FOR...OF: ventaActual
    for (const item of ventaActual) {
        // IF (SIMPLE): item[V_CODIGO] === codigo
        if (item[V_CODIGO] === codigo) {
            // SALIDA: ALERT
            alert("Este producto está en la venta actual. Quítalo de la venta antes de eliminarlo.");
            return;
        }
    }

    const posicion = posicionEnInventario(codigo);
    // CONFIRMACION: CONFIRM
    if (!confirm("¿Eliminar " + inventario[posicion][COL_NOMBRE] + " del inventario?")) {
        return;
    }

    inventario.splice(posicion, 1);
    guardarInventario();
    // IF (SIMPLE): codigoEnEdicion === codigo
    if (codigoEnEdicion === codigo) {
        limpiarFormularioInventario();
    }
    dibujarInventario();
    filtrarProductos();
    mostrarAviso("🗑️ Producto eliminado");
}


/* =====================================================
   INVENTARIO: TABLA
   ===================================================== */

// OPERACION MOSTRAR: dibujarInventario
function dibujarInventario() {
    const texto = quitarTildes(document.getElementById("buscar-inventario").value.trim());
    const cuerpo = document.getElementById("lista-inventario");
    const lista = ordenarBurbuja(inventario.filter(function (fila) {
        return texto === "" ||
            quitarTildes(fila[COL_CODIGO]).includes(texto) ||
            quitarTildes(fila[COL_NOMBRE]).includes(texto) ||
            quitarTildes(fila[COL_MARCA]).includes(texto);
    }), COL_CODIGO);

    cuerpo.innerHTML = "";
    // IF (SIMPLE): lista.length === 0
    if (lista.length === 0) {
        cuerpo.innerHTML = "<tr><td colspan='6' class='vacio'>No hay productos que coincidan.</td></tr>";
    }

    let unidades = 0;
    let valor = 0;
    // FOREACH: inventario
    inventario.forEach(function (fila) {
        const producto = Producto.desdeFila(fila);
        unidades += producto.stock;
        valor += producto.valorEnStock();
    });

    // FOREACH: lista
    lista.forEach(function (fila) {
        const producto = Producto.desdeFila(fila);
        const etiquetaDescuento = producto.porcentajeDescuento() > 0
            ? " <small>(-" + producto.porcentajeDescuento() + "%)</small>"
            : "";
        const tr = document.createElement("tr");
        tr.innerHTML =
            "<td>" + producto.codigo + "</td>" +
            "<td>" + producto.nombre + "</td>" +
            "<td>" + producto.marca + "</td>" +
            "<td>" + formatearSoles(producto.precio) + etiquetaDescuento + "</td>" +
            "<td class='" + (producto.estaAgotado() ? "sin-stock" : producto.tienePocoStock() ? "poco-stock" : "") + "'>" + producto.stock + "</td>" +
            "<td class='acciones-fila'><button type='button' class='boton-editar'>Editar</button>" +
            "<button type='button' class='boton-eliminar'>Eliminar</button></td>";

        tr.querySelector(".boton-editar").addEventListener("click", function () {
            editarProducto(fila[COL_CODIGO]);
        });
        tr.querySelector(".boton-eliminar").addEventListener("click", function () {
            eliminarProducto(fila[COL_CODIGO]);
        });
        cuerpo.appendChild(tr);
    });

    document.getElementById("resumen-inventario").textContent =
        inventario.length + " productos · " + unidades + " unidades · " + formatearSoles(valor) + " en stock";
}


/* =====================================================
   CAMBIAR ENTRE VENTA E INVENTARIO
   ===================================================== */

function alternarVista() {
    if (sesion === null) {
        return;
    }
    const inventarioPanel = document.getElementById("inventario");
    const pos = document.getElementById("pos");
    const boton = document.getElementById("boton-vista");
    const mostrarInventario = inventarioPanel.hidden;

    inventarioPanel.hidden = !mostrarInventario;
    pos.hidden = mostrarInventario;
    boton.textContent = mostrarInventario ? "🧾 Venta" : "📦 Inventario";

    // IF - ELSE (DOBLE): mostrarInventario
    if (mostrarInventario) {
        limpiarFormularioInventario();
        dibujarInventario();
    } else {
        filtrarProductos();
    }
}


/* =====================================================
   PANTALLA COMPLETA
   ===================================================== */

function alternarPantallaCompleta() {
    const enPantallaCompleta = document.fullscreenElement || document.webkitFullscreenElement;
    // IF - ELSE (DOBLE): enPantallaCompleta
    if (enPantallaCompleta) {
        // IF ANIDADO - ELSE IF (MULTIPLE): document.exitFullscreen
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        }
    } else {
        const pagina = document.documentElement;
        // IF ANIDADO - ELSE IF (MULTIPLE): pagina.requestFullscreen
        if (pagina.requestFullscreen) {
            pagina.requestFullscreen();
        } else if (pagina.webkitRequestFullscreen) {
            pagina.webkitRequestFullscreen();
        }
    }
}

function actualizarBotonPantalla() {
    const boton = document.getElementById("boton-pantalla");
    const enPantallaCompleta = document.fullscreenElement || document.webkitFullscreenElement;
    boton.innerHTML = enPantallaCompleta ? "&#10005; Salir de pantalla completa" : "&#x26F6; Pantalla completa";
}

function actualizarReloj() {
    document.getElementById("caja-reloj").textContent =
        new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
}


/* =====================================================
   INICIO
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {
    cargarTipografia();
    crearBotonArriba();
    iniciarTeclaEscape();

    actualizarReloj();
    setInterval(actualizarReloj, 30000);
    mostrarPantalla();
    cambiarFormaPago();

    document.getElementById("form-apertura").addEventListener("submit", abrirCaja);
    document.getElementById("buscar-producto").addEventListener("input", filtrarProductos);
    document.getElementById("buscar-producto").addEventListener("keydown", function (evento) {
        // IF (SIMPLE): evento.key === "Enter" && productosVisibles.…
        if (evento.key === "Enter" && productosVisibles.length > 0) {
            agregarALaVenta(productosVisibles[0]);
            this.select();
        }
    });
    document.getElementById("orden-productos").addEventListener("change", filtrarProductos);
    document.getElementById("descuento").addEventListener("input", dibujarVenta);
    document.getElementById("recibido").addEventListener("input", calcularVuelto);
    document.getElementById("forma-pago").addEventListener("change", cambiarFormaPago);
    document.getElementById("boton-cancelar").addEventListener("click", cancelarVenta);
    document.getElementById("boton-cobrar").addEventListener("click", cobrar);
    document.getElementById("boton-exportar").addEventListener("click", exportarCSV);
    document.getElementById("boton-cierre").addEventListener("click", cierreDeCaja);
    document.getElementById("boton-pantalla").addEventListener("click", alternarPantallaCompleta);
    document.getElementById("boton-vista").addEventListener("click", alternarVista);
    document.getElementById("form-inventario").addEventListener("submit", guardarProducto);
    document.getElementById("boton-limpiar-inv").addEventListener("click", limpiarFormularioInventario);
    document.getElementById("buscar-inventario").addEventListener("input", dibujarInventario);
    document.addEventListener("fullscreenchange", actualizarBotonPantalla);
    document.addEventListener("webkitfullscreenchange", actualizarBotonPantalla);
});
