
 // ELEMENTOS DE EDICIÓN DEL PERFIL
const tabsEdicion = document.querySelectorAll(".perfil-tabs button[data-target]");
const vistasEdicion = document.querySelectorAll(".edicion-vista");
const pildorasEstilo = document.querySelectorAll(".pildoras-estilo button");
const formularioDetalles = document.querySelector(".formulario-edicion-detalles");

// ELEMENTOS DE POSTULACIONES Y PISTAS
const listaPostulacionesEl = document.querySelector(".lista-postulaciones-cuenta");
const listaPistasEl = document.querySelector(".lista-pistas-cuenta");
const filtrosEstadoBtns = document.querySelectorAll(".filtros-estado button[data-estado]");
const filtrosPistasBtns = document.querySelectorAll(".filtros-pistas button[data-filtro-pista]");

// ENCABEZADOS DE LAS VISTAS DE EDICIÓN
const encabezadosEdicion = {
    "vista-edicion-detalles": {
        titulo: "Edita tu perfil",
        subtitulo: "Completa la información de tu agrupación para que otros usuarios puedan conocerte. Puedes actualizarla cuando quieras."
    },
    "vista-edicion-portafolio": {
        titulo: "Edita tu portafolio",
        subtitulo: "Comparte fotografías y videos de tus presentaciones para mostrar tu talento y trayectoria a la comunidad. Puedes actualizar tu portafolio cuando quieras."
    },
    "vista-edicion-postulaciones": {
        titulo: "Revisa y edita tus postulaciones",
        subtitulo: "Consulta y administra las postulaciones de tu agrupación."
    },
    "vista-edicion-pistas": {
        titulo: "Revisa y edita tus pistas de audio",
        subtitulo: "Consulta y administra las pistas de audio que subiste."
    }
};

// DATOS DE LA CUENTA
let estadoDatosCuenta = {
    artista: null,
    eventosPorId: {},
    postulaciones: [],
    pistas: [],
    filtroPostulacion: "todas",
    filtroPista: "todas"
};

// NORMALIZAR TEXTOS PARA COMPARAR ESTADOS
function normalizarTexto(texto = "") {
    return String(texto)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

// ACTUALIZAR ENCABEZADO DE EDICIÓN
function actualizarEncabezadoEdicion(targetId) {
    const info = encabezadosEdicion[targetId];

    if (!info) {
        return;
    }

    const tituloEl = document.querySelector(".edicion-intro h1");
    const subtituloEl = document.querySelector(".edicion-intro p");

    if (tituloEl) {
        tituloEl.textContent = info.titulo;
    }

    if (subtituloEl) {
        subtituloEl.textContent = info.subtitulo;
    }
}

// CAMBIAR ENTRE LAS VISTAS DE EDICIÓN
function cambiarVistaEdicion(targetId) {
    const vistaActual = Array.from(vistasEdicion).find((vista) => {
        return !vista.hidden;
    });

    const siguienteVista = document.getElementById(targetId);

    if (!siguienteVista || vistaActual === siguienteVista) {
        return;
    }

    tabsEdicion.forEach((btn) => {
        btn.classList.toggle("tab-activa", btn.dataset.target === targetId);
    });

    actualizarEncabezadoEdicion(targetId);

    if (vistaActual) {
        vistaActual.classList.remove("entrando");
        vistaActual.classList.add("saliendo-izquierda");

        setTimeout(() => {
            vistaActual.hidden = true;
            vistaActual.classList.remove("saliendo-izquierda");

            siguienteVista.hidden = false;
            siguienteVista.classList.remove("entrando");

            void siguienteVista.offsetWidth;

            siguienteVista.classList.add("entrando");
        }, 260);

    } else {
        siguienteVista.hidden = false;
        siguienteVista.classList.add("entrando");
    }
}

// COMPROBAR SI UNA POSTULACIÓN COINCIDE CON EL FILTRO
function coincideFiltroEstado(estadoTexto, filtro) {
    if (filtro === "todas") {
        return true;
    }

    const estado = normalizarTexto(estadoTexto);

    if (filtro === "en-revision") {
        return estado.includes("revision");
    } else if (filtro === "aceptadas") {
        return estado.includes("aceptada") || estado.includes("aprobada");
    } else if (filtro === "finalizadas") {
        return estado.includes("finalizada") || estado.includes("finalizado");
    } else if (filtro === "rechazadas") {
        return estado.includes("rechazada") || estado.includes("rechazado");
    }

    return true;
}

// MOSTRAR INSIGNIA DEL ESTADO DE POSTULACIÓN
function obtenerInsigniaEstado(estadoTexto) {
    const limpio = estadoTexto || "Pendiente";
    const estado = normalizarTexto(limpio);

    if (estado.includes("finalizada") || estado.includes("finalizado")) {
        return `<span class="insignia-estado-finalizada">ESTADO: ${limpio}</span>`;
    } else {
        return `<span class="insignia-estado-aprobada">ESTADO: <strong>${limpio}</strong></span>`;
    }
}

// MOSTRAR POSTULACIONES DE LA AGRUPACIÓN
function mostrarPostulaciones() {
    if (!listaPostulacionesEl) {
        return;
    }

    const filtradas = estadoDatosCuenta.postulaciones.filter((post) => {
        return coincideFiltroEstado(post.estado, estadoDatosCuenta.filtroPostulacion);
    });

    if (filtradas.length === 0) {
        listaPostulacionesEl.innerHTML = "<p>No hay postulaciones para este filtro.</p>";
        return;
    }

    let postulacionesHtml = "";

    filtradas.forEach((post) => {
        const evento = estadoDatosCuenta.eventosPorId[post.eventoId] || {};
        const tituloEvento = post.nombreEvento || evento.titulo || "Evento sin nombre";

        let fechaEvento = "Por confirmar";

        if (evento.convocatoria && evento.convocatoria.fechasImportantes) {
            fechaEvento = evento.convocatoria.fechasImportantes.fechaPresentacion || fechaEvento;
        } else if (evento.fecha) {
            fechaEvento = evento.fecha;
        }

        const imagenEvento = evento.imagenBanner || "";
        const categoria = post.modalidad || (post.presentacion && post.presentacion.tipo) || "—";

        let nombrePista = "Sin pista adjunta";

        if (post.pistaAudio && post.pistaAudio.archivo) {
            nombrePista = post.pistaAudio.archivo;
        }

        // COMPROBAR SI EL EVENTO YA PASÓ
        const esPasado = post.esPasado === true;

        // IMAGEN DEL EVENTO
        let imagenHtml = "";

        if (imagenEvento) {
            imagenHtml = `<img src="${imagenEvento}" alt="${tituloEvento}">`;
        }

        // ACCIONES DE LA POSTULACIÓN
        let accionesHtml = `
            <a href="09-confirmacion-postulacion.html?id=${encodeURIComponent(post.id)}" class="boton-accion-secundario">Ver postulación</a>
        `;

        if (!esPasado) {
            accionesHtml += `
                <a href="08-postulacion.html?id=${encodeURIComponent(post.id)}" class="boton-accion-secundario">
                    Editar postulación
                </a>

                <button type="button" class="boton-accion-oscuro" data-postulacion-id="${post.id}">
                    Eliminar postulación
                </button>
            `;
        }

        // TARJETA DE POSTULACIÓN
        postulacionesHtml += `
            <article class="postulacion-item-card">
                <div class="postulacion-item-cuerpo">
                    <div class="postulacion-imagen">
                        ${imagenHtml}
                    </div>

                    <div class="postulacion-detalles">
                        <div class="postulacion-titulo-fila">
                            <h3>${tituloEvento}</h3>
                            ${obtenerInsigniaEstado(post.estado)}
                        </div>

                        <section class="postulacion-meta-lista">
                            <div class="fechas-lista">
                                <p>
                                    <strong>Fecha de evento</strong>
                                    <span>${fechaEvento}</span>
                                </p>
                                <p>
                                    <strong>Fecha de postulación</strong>
                                    <span>${post.fechaPostulacion || "—"}</span>
                                </p>
                                <p>
                                    <strong>Categoría</strong>
                                    <span>${categoria}</span>
                                </p>
                                <p>
                                    <strong>Pista de audio enviada</strong>
                                    <span>${nombrePista}</span>
                                </p>
                            </div>
                        </section>
                    </div>
                </div>

                <div class="postulacion-acciones">
                    ${accionesHtml}
                </div>
            </article>
        `;
    });

    listaPostulacionesEl.innerHTML = postulacionesHtml;
}

// COMPROBAR SI UN EVENTO YA FINALIZÓ
function esEventoFinalizado(pista, evento) {
    const postAsociada = estadoDatosCuenta.postulaciones.find((post) => {

        const mismaPista = post.pistaAudio && post.pistaAudio.id === pista.id;

        const mismoEvento = pista.eventoId && post.eventoId && post.eventoId === pista.eventoId;

        return mismaPista || mismoEvento;
    });

    if (postAsociada && postAsociada.esPasado === true) {
        return true;
    }

    // COMPROBAR SI EL EVENTO ESTÁ MARCADO COMO FINALIZADO
    if (evento.esPasado === true) {
        return true;
    }

    if (postAsociada) {
        const estadoPost = normalizarTexto(postAsociada.estado);

        if (
            estadoPost.includes("finalizada") ||
            estadoPost.includes("finalizado")
        ) {
            return true;
        }
    }
    return false;
}

// MOSTRAR PISTAS DE AUDIO DE LA AGRUPACIÓN
function mostrarPistasAudio() {
    if (!listaPistasEl) {
        return;
    }

    const filtradas = estadoDatosCuenta.pistas.filter((pista) => {
        const evento = estadoDatosCuenta.eventosPorId[pista.eventoId] || {};
        const finalizada = esEventoFinalizado(pista, evento);

        if (estadoDatosCuenta.filtroPista === "futuros") {
            return !finalizada;
        } else if (estadoDatosCuenta.filtroPista === "finalizados") {
            return finalizada;
        }

        return true;
    });

    if (filtradas.length === 0) {
        listaPistasEl.innerHTML = "<p>No hay pistas de audio para este filtro.</p>";
        return;
    }

    let pistasHtml = "";

    filtradas.forEach((pista) => {
        const evento = estadoDatosCuenta.eventosPorId[pista.eventoId] || {};
        const finalizada = esEventoFinalizado(pista, evento);

        let cancionesTexto = "—";

        if (Array.isArray(pista.canciones)) {
            cancionesTexto = pista.canciones.join(", ");
        } else if (pista.canciones) {
            cancionesTexto = pista.canciones;
        }

        // INFORMACIÓN DEL EVENTO
        let eventoTexto = "Evento no especificado";

        if (evento.titulo) {
            eventoTexto = evento.titulo;

            if (finalizada) {
                eventoTexto += ` <span>·</span> <strong>FINALIZADO</strong>`;
            }
        }

        // FICHA TÉCNICA DE LA PISTA
        const fichaItems = [pista.formato, pista.duracion, pista.tamano].filter(Boolean);

        let fichaHtml = "";

        if (fichaItems.length > 0) {
            fichaItems.forEach((dato, index) => {
                if (index > 0) {
                    fichaHtml += " <span>·</span> ";
                }

                fichaHtml += `<span>${dato}</span>`;
            });
        } else {
            fichaHtml = "<span>Sin ficha técnica</span>";
        }

        // ACCIONES DE LA PISTA
        let accionesHtml = `
            <a href="09-confirmacion-postulacion.html?pista=${encodeURIComponent(pista.id)}" class="boton-pista-accion">Ver postulación</a>
        `;

        if (!finalizada) {
            accionesHtml += `
                <a href="08-postulacion.html?pista=${encodeURIComponent(pista.id)}" class="boton-pista-accion">Editar pista de audio</a>
            `;
        }

        // TARJETA DE PISTA
        pistasHtml += `
            <article class="pista-item-card">
                <p class="pista-etiqueta-nombre">Nombre de pista:</p>

                <h3 class="pista-archivo-titulo">
                    ${pista.archivo || "Archivo sin nombre"}
                </h3>

                <div class="pista-ficha-tecnica">
                    ${fichaHtml}
                </div>

                <section class="pista-datos-lista">
                    <div class="pista-detalle-fila">
                        <p>
                            <strong>Nombre de presentación:</strong>
                            <span><strong>${pista.presentacion || "—"}</strong></span>
                        </p>

                        <p>
                            <strong>Tipo de presentación:</strong>
                            <span>${pista.tipoPresentacion || "—"}</span>
                        </p>

                        <p>
                            <strong>Canciones interpretadas:</strong>
                            <span>${cancionesTexto}</span>
                        </p>

                        <p>
                            <strong>Evento:</strong>
                            <span>${eventoTexto}</span>
                        </p>
                    </div>
                </section>

                <div class="pista-acciones">
                    ${accionesHtml}
                </div>
            </article>
        `;
    });

    listaPistasEl.innerHTML = pistasHtml;
}

// CARGAR DATOS DE LA CUENTA DESDE LOS ARCHIVOS JSON
async function cargarDatosCuenta() {
    const params = new URLSearchParams(window.location.search);
    const idArtista = params.get("id") || "k-pulse";

    const inputNombre = document.getElementById("nombre-agrupacion");

    // MOSTRAR NOMBRE DE LA AGRUPACIÓN
    if (inputNombre && !inputNombre.value) {
        inputNombre.value = idArtista === "k-pulse" ? "K-PULSE" : idArtista;
    }

    // CARGAR LOS TRES ARCHIVOS JSON
    const [resArtistas, resEventos, resPostulaciones] = await Promise.all([
        fetch("./data/artistas.json"),
        fetch("./data/eventos.json"),
        fetch("./data/postulaciones.json")
    ]);

    if (!resArtistas.ok || !resEventos.ok || !resPostulaciones.ok) {
        throw new Error("No se pudieron cargar uno o más archivos JSON de datos.");
    }

    // CONVERTIR LAS RESPUESTAS EN DATOS JAVASCRIPT
    const [datosArtistas, datosEventos, datosPostulaciones] = await Promise.all([
        resArtistas.json(),
        resEventos.json(),
        resPostulaciones.json()
    ]);

    // BUSCAR LA AGRUPACIÓN
    const artista = (datosArtistas.artistas || []).find((item) => {
        return item.id === idArtista;
    }) || null;

    // ORGANIZAR LOS EVENTOS POR ID
    const eventosPorId = {};

    (datosEventos.eventos || []).forEach((evento) => {
        if (evento && evento.id) {
            eventosPorId[evento.id] = evento;
        }
    });

    // BUSCAR LAS POSTULACIONES DE LA AGRUPACIÓN
    const postulacionesArtista = (datosPostulaciones.postulaciones || []).filter((post) => {
        return post.artistaId === idArtista;
    });

    // OBTENER LAS PISTAS DE AUDIO
    const pistasArtista = artista && Array.isArray(artista.pistasAudio)
        ? artista.pistasAudio
        : [];

    // ACTUALIZAR LOS DATOS DE LA CUENTA
    estadoDatosCuenta = {
        ...estadoDatosCuenta,
        artista: artista,
        eventosPorId: eventosPorId,
        postulaciones: postulacionesArtista,
        pistas: pistasArtista
    };

    // MOSTRAR EL NOMBRE DE LA AGRUPACIÓN
    if (artista && inputNombre) {
        inputNombre.value = artista.nombre || inputNombre.value;
    }

    // MOSTRAR POSTULACIONES Y PISTAS
    mostrarPostulaciones();
    mostrarPistasAudio();
}

// CAMBIAR ENTRE PESTAÑAS
tabsEdicion.forEach((boton) => {
    boton.addEventListener("click", () => {
        cambiarVistaEdicion(boton.dataset.target);
    });
});

// FILTRAR POSTULACIONES POR ESTADO
filtrosEstadoBtns.forEach((boton) => {
    boton.addEventListener("click", () => {
        filtrosEstadoBtns.forEach((btn) => {
            btn.classList.remove("filtro-estado-activo");
        });

        boton.classList.add("filtro-estado-activo");

        estadoDatosCuenta.filtroPostulacion = boton.dataset.estado || "todas";

        mostrarPostulaciones();
    });
});

// FILTRAR PISTAS POR ESTADO DEL EVENTO
filtrosPistasBtns.forEach((boton) => {
    boton.addEventListener("click", () => {
        filtrosPistasBtns.forEach((btn) => {
            btn.classList.remove("filtro-pista-activo");
        });

        boton.classList.add("filtro-pista-activo");

        estadoDatosCuenta.filtroPista = boton.dataset.filtroPista || "todas";

        mostrarPistasAudio();
    });
});

// ACTIVAR ESTILOS VISUALES
pildorasEstilo.forEach((boton) => {
    boton.addEventListener("click", () => {
        boton.classList.toggle("activa");
    });
});

// REDIRIGIR AL PERFIL DE LA AGRUPACIÓN
if (formularioDetalles) {
    formularioDetalles.addEventListener("submit", (evento) => {
        evento.preventDefault();

        const params = new URLSearchParams(window.location.search);
        const idArtista = params.get("id") || "k-pulse";

        window.location.href = `03-perfil-artista.html?id=${encodeURIComponent(idArtista)}`;
    });
}

// MOSTRAR MENSAJES SI OCURRE UN ERROR AL CARGAR LOS DATOS
cargarDatosCuenta().catch((error) => {
    if (listaPostulacionesEl) {
        listaPostulacionesEl.innerHTML = `<p>${error.message}</p>`;
    }

    if (listaPistasEl) {
        listaPistasEl.innerHTML = `<p>${error.message}</p>`;
    }
});