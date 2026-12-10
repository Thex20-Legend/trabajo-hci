// Menu movil y tamano de texto
const btnMenu = document.getElementById("btnMenu");
const menuPrincipal = document.getElementById("menuPrincipal");

btnMenu.addEventListener("click", function () {
    const abierto = menuPrincipal.classList.toggle("abierto");
    btnMenu.setAttribute("aria-expanded", abierto);
});

const btnTamanoTexto = document.getElementById("btnTamanoTexto");
btnTamanoTexto.addEventListener("click", function () {
    const activo = document.body.classList.toggle("letra-grande");
    btnTamanoTexto.setAttribute("aria-pressed", activo);
    btnTamanoTexto.textContent = activo ? "Letra normal" : "Letra mas grande";
});

// Planificador de rutas y mapa real
const formularioRuta = document.getElementById("formularioRuta");
const inputOrigen = document.getElementById("origen");
const inputDestino = document.getElementById("destino");
const inputHora = document.getElementById("hora");
const errorRuta = document.getElementById("errorRuta");

const resultadosBloque = document.getElementById("resultadosBloque");
const subtituloResultados = document.getElementById("subtituloResultados");
const listaRutas = document.getElementById("listaRutas");
const mapaRealLima = document.getElementById("mapaRealLima");
const etiquetaZonaMapa = document.getElementById("etiquetaZonaMapa");

let rutasActuales = [];

function obtenerUrlMapa(origen, destino) {
    const texto = (origen + " " + destino).toLowerCase();

    if (texto.includes("monterrico") || texto.includes("villa") || texto.includes("surco") || texto.includes("molina")) {
        return {
            zona: "Zona Sur / Este de Lima (referencia)",
            url: "https://www.openstreetmap.org/export/embed.html?bbox=-77.0150%2C-12.1650%2C-76.9200%2C-12.0750&layer=mapnik&marker=-12.1041%2C-76.9636"
        };
    }

    if (texto.includes("olivos") || texto.includes("smp") || texto.includes("martin") || texto.includes("norte")) {
        return {
            zona: "Zona Norte / Centro de Lima (referencia)",
            url: "https://www.openstreetmap.org/export/embed.html?bbox=-77.0950%2C-12.0650%2C-77.0150%2C-11.9800&layer=mapnik&marker=-12.0150%2C-77.0550"
        };
    }

    return {
        zona: "Zona Oeste / Centro-Sur de Lima (referencia)",
        url: "https://www.openstreetmap.org/export/embed.html?bbox=-77.1050%2C-12.1350%2C-77.0150%2C-12.0650&layer=mapnik&marker=-12.1000%2C-77.0600"
    };
}

function actualizarMapa(origen, destino) {
    if (!mapaRealLima) return;
    const info = obtenerUrlMapa(origen, destino);
    mapaRealLima.src = info.url;
    etiquetaZonaMapa.textContent = info.zona;
}

function generarRutas(origen, destino, hora) {
    return [
        {
            tipo: "recomendada",
            etiqueta: "Recomendada",
            servicio: "Corredor + conexion local",
            minutos: 45,
            tarifa: 3.50,
            transbordos: "1 transbordo",
            detalle: "Salida desde " + origen + " a las " + hora + ", conexion por eje principal y tramo final hacia " + destino + "."
        },
        {
            tipo: "rapida",
            etiqueta: "Mas rapida",
            servicio: "Troncal / ruta directa",
            minutos: 36,
            tarifa: 4.20,
            transbordos: "1 transbordo",
            detalle: "Recorrido directo hacia estacion o via troncal para reducir tiempos hacia " + destino + "."
        },
        {
            tipo: "economica",
            etiqueta: "Mas economica",
            servicio: "Linea urbana unica",
            minutos: 58,
            tarifa: 2.00,
            transbordos: "Sin transbordos",
            detalle: "Trayecto de " + origen + " a " + destino + " en una sola unidad con menor tarifa referencial."
        }
    ];
}

function renderizarRutas(lista) {
    listaRutas.innerHTML = "";

    lista.forEach(function (ruta, indice) {
        const card = document.createElement("article");
        card.className = indice === 0 ? "ruta-card seleccionada" : "ruta-card";

        card.innerHTML =
            '<div class="ruta-card__top">' +
                '<span class="ruta-card__tag">' + ruta.etiqueta + '</span>' +
                '<strong>' + ruta.minutos + ' min</strong>' +
            '</div>' +
            '<h4>' + ruta.servicio + '</h4>' +
            '<ul class="ruta-card__lista">' +
                '<li><strong>Tarifa ref.:</strong> S/ ' + ruta.tarifa.toFixed(2) + '</li>' +
                '<li><strong>Transbordos:</strong> ' + ruta.transbordos + '</li>' +
            '</ul>' +
            '<div class="ruta-card__detalle">' + ruta.detalle + '</div>';

        card.addEventListener("click", function () {
            document.querySelectorAll(".ruta-card").forEach(function (item) {
                item.classList.remove("seleccionada");
            });
            card.classList.add("seleccionada");
        });

        listaRutas.appendChild(card);
    });
}

// Carga inicial para mostrar el mapa y opciones desde el primer momento
rutasActuales = generarRutas("San Miguel", "Miraflores", "07:30");
renderizarRutas(rutasActuales);
actualizarMapa("San Miguel", "Miraflores");

document.querySelectorAll(".chip-ejemplo").forEach(function (chip) {
    chip.addEventListener("click", function () {
        inputOrigen.value = chip.dataset.origen;
        inputDestino.value = chip.dataset.destino;
        inputHora.value = chip.dataset.hora;
        errorRuta.hidden = true;

        rutasActuales = generarRutas(chip.dataset.origen, chip.dataset.destino, chip.dataset.hora);
        subtituloResultados.textContent = 'De "' + chip.dataset.origen + '" hacia "' + chip.dataset.destino + '" · Salida: ' + chip.dataset.hora + ' (ejemplo)';
        renderizarRutas(rutasActuales);
        actualizarMapa(chip.dataset.origen, chip.dataset.destino);
    });
});

formularioRuta.addEventListener("submit", function (event) {
    event.preventDefault();

    const origen = inputOrigen.value.trim();
    const destino = inputDestino.value.trim();
    const hora = inputHora.value;

    if (!origen || !destino || !hora) {
        errorRuta.textContent = "Completa punto de partida, destino y hora de salida.";
        errorRuta.hidden = false;
        return;
    }

    errorRuta.hidden = true;
    rutasActuales = generarRutas(origen, destino, hora);
    subtituloResultados.textContent = 'De "' + origen + '" hacia "' + destino + '" · Salida: ' + hora + ' (ejemplo)';
    renderizarRutas(rutasActuales);
    actualizarMapa(origen, destino);
    resultadosBloque.scrollIntoView({ behavior: "smooth" });
});

document.querySelectorAll(".btn-orden").forEach(function (boton) {
    boton.addEventListener("click", function () {
        document.querySelectorAll(".btn-orden").forEach(function (b) {
            b.classList.remove("activo");
        });
        boton.classList.add("activo");

        const criterio = boton.dataset.orden;
        const copia = rutasActuales.slice();

        if (criterio === "rapida") {
            copia.sort(function (a, b) { return a.minutos - b.minutos; });
        } else if (criterio === "economica") {
            copia.sort(function (a, b) { return a.tarifa - b.tarifa; });
        }

        renderizarRutas(copia);
    });
});

// Modal de reporte demostrativo
const modalReporte = document.getElementById("modalReporte");
const btnAbrirReporte = document.getElementById("btnAbrirReporte");
const btnCerrarModal = document.getElementById("btnCerrarModal");
const formularioReporte = document.getElementById("formularioReporte");
const listaAlertas = document.getElementById("listaAlertas");

btnAbrirReporte.addEventListener("click", function () {
    modalReporte.hidden = false;
});

btnCerrarModal.addEventListener("click", function () {
    modalReporte.hidden = true;
});

formularioReporte.addEventListener("submit", function (event) {
    event.preventDefault();

    const tipo = document.getElementById("tipoIncidencia").value;
    const ubicacion = document.getElementById("ubicacionIncidencia").value.trim();
    const detalle = document.getElementById("detalleIncidencia").value.trim();

    if (!ubicacion || !detalle) return;

    const nuevaAlerta = document.createElement("article");
    nuevaAlerta.className = "alerta alerta--media";
    nuevaAlerta.innerHTML =
        '<span class="etiqueta-estado estado--media">' + tipo + '</span>' +
        '<h3>' + ubicacion + '</h3>' +
        '<p>' + detalle + '</p>' +
        '<small>Ejemplo demostrativo nuevo · Recien agregado</small>';

    listaAlertas.prepend(nuevaAlerta);
    formularioReporte.reset();
    modalReporte.hidden = true;
});

// Preguntas frecuentes
document.querySelectorAll(".faq__pregunta").forEach(function (boton) {
    boton.addEventListener("click", function () {
        const respuesta = boton.nextElementSibling;
        const signo = boton.querySelector(".faq__signo");
        const abierto = boton.getAttribute("aria-expanded") === "true";

        boton.setAttribute("aria-expanded", !abierto);
        respuesta.hidden = abierto;
        signo.textContent = abierto ? "+" : "-";
    });
});

// Botones de descarga y formulario de contacto
const mensajeDescarga = document.getElementById("mensajeDescarga");
document.querySelectorAll(".btn-descarga").forEach(function (boton) {
    boton.addEventListener("click", function () {
        mensajeDescarga.textContent = "Aplicacion para " + boton.dataset.plataforma + " en etapa academica. Puedes usar el planificador web en esta pagina.";
        mensajeDescarga.hidden = false;
    });
});

const formularioContacto = document.getElementById("formularioContacto");
const feedbackContacto = document.getElementById("feedbackContacto");

formularioContacto.addEventListener("submit", function (event) {
    event.preventDefault();

    const nombre = document.getElementById("nombreContacto").value.trim();
    const correo = document.getElementById("correoContacto").value.trim();
    const mensaje = document.getElementById("mensajeContacto").value.trim();

    if (!nombre || !correo || !mensaje) {
        feedbackContacto.className = "aviso-error";
        feedbackContacto.textContent = "Completa nombre, correo y mensaje.";
        feedbackContacto.hidden = false;
        return;
    }

    feedbackContacto.className = "aviso-exito";
    feedbackContacto.textContent = "Mensaje registrado como demostracion para " + nombre + ".";
    feedbackContacto.hidden = false;
    formularioContacto.reset();
});