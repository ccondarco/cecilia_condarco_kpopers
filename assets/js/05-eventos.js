const contenedorCalendario = document.querySelector(".calendario-eventos");
const seccionConvocatorias = document.querySelector(".convocatorias-abiertas");
const inputBuscador = document.querySelector(".buscador input");

let eventosLista = [];

function normalizar(texto) {
    return String(texto).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function obtenerDescripcionCorta(evento) {
    if (evento.descripcionBreve) {
        return evento.descripcionBreve;
    } else if (evento.descripcion) {
        return evento.descripcion;
    } else if (evento.descripcionDetallada) {
        return evento.descripcionDetallada;
    } else {
        return "";
    }
}

function mostrarCalendario(eventos) {
    if (eventos.length === 0) {
        contenedorCalendario.innerHTML = "<p>No se encontraron eventos con ese criterio.</p>";
        return;
    }

    let contenido = "";

    eventos.forEach(function(evento) {
        const fecha = window.EscenaKDatos.parsearFechaEvento(evento.fecha);
        const recinto = evento.lugar ? evento.lugar.recinto : "";

        let subtituloHtml = "";
        let lugarHtml = "";
        let horaHtml = "";

        if (evento.subtitulo) {
            subtituloHtml = `<p class="evento-subtitulo">${evento.subtitulo}</p>`;
        }

        if (recinto) {
            lugarHtml = `<p class="evento-lugar">${recinto}</p>`;
        }

        if (evento.hora) {
            horaHtml = `<p class="evento-hora">HRS. ${evento.hora}</p>`;
        }

        contenido += `
            <article class="evento-item">
                <div class="fecha-badge">
                    <span class="mes">${fecha.mesTexto}</span>
                    <span class="dia">${fecha.diaTexto}</span>
                </div>

                <div class="evento-info">
                    <h3>
                        <a href="06-detalle-evento.html?id=${encodeURIComponent(evento.id)}">
                            ${evento.titulo}
                        </a>
                    </h3>

                    ${subtituloHtml}
                    ${lugarHtml}

                    <p class="evento-descripcion">${obtenerDescripcionCorta(evento)}</p>

                    ${horaHtml}
                </div>
            </article>
        `;
    });

    contenedorCalendario.innerHTML = contenido;
}

function mostrarConvocatoriasAbiertas(eventos) {
    if (!seccionConvocatorias) {
        return;
    }

    let contenido = "";

    const encabezado = seccionConvocatorias.querySelector(".convocatorias-header");

    if (encabezado) {
        contenido = encabezado.outerHTML;
    }

    const abiertas = eventos.filter(function(evento) {
        return evento.convocatoria && evento.convocatoria.abierta === true;
    });

    if (abiertas.length === 0) {
        seccionConvocatorias.innerHTML = contenido + "<p>No hay convocatorias abiertas por el momento.</p>";
        return;
    }

    abiertas.forEach(function(evento) {
        const convocatoria = evento.convocatoria;

        let categoriasTexto = "";
        let fechaPresentacion = evento.fecha;
        let cierreInscripciones = "";
        let descripcion = obtenerDescripcionCorta(evento);
        let imagenHtml = "";

        if (convocatoria.categoriasParticipacion) {
            convocatoria.categoriasParticipacion.forEach(function(categoria) {
                if (categoria.nombre) {
                    if (categoriasTexto !== "") {
                        categoriasTexto += " o ";
                    }

                    categoriasTexto += categoria.nombre;
                }
            });
        }

        if (convocatoria.fechasImportantes) {
            if (convocatoria.fechasImportantes.fechaPresentacion) {
                fechaPresentacion = convocatoria.fechasImportantes.fechaPresentacion;
            }

            if (convocatoria.fechasImportantes.cierreInscripciones) {
                cierreInscripciones = convocatoria.fechasImportantes.cierreInscripciones;
            }
        }

        if (convocatoria.descripcionBreve) {
            descripcion = convocatoria.descripcionBreve;
        } else if (convocatoria.descripcion) {
            descripcion = convocatoria.descripcion;
        } else if (convocatoria.descripcionDetallada) {
            descripcion = convocatoria.descripcionDetallada;
        }

        if (evento.imagenBanner) {
            imagenHtml = `
                <div class="convocatoria-imagen">
                    <img src="${evento.imagenBanner}" alt="${evento.titulo}">
                </div>
            `;
        }

        let fechaHtml = "";
        let cierreHtml = "";
        let categoriasHtml = "";

        if (fechaPresentacion) {
            fechaHtml = `<p class="convocatoria-fecha">${fechaPresentacion}`;

            if (evento.hora) {
                fechaHtml += ` | Hrs. ${evento.hora}`;
            }

            fechaHtml += "</p>";
        }

        if (cierreInscripciones) {
            cierreHtml = `<p class="convocatoria-vence">Cierre de inscripciones: ${cierreInscripciones}</p>`;
        }

        if (categoriasTexto) {
            categoriasHtml = `<p class="convocatoria-modalidad">- ${categoriasTexto}</p>`;
        }

        contenido += `
            <article class="convocatoria-card">
                ${imagenHtml}

                <div class="convocatoria-cuerpo">
                    <h3>
                        <a href="07-detalle-convocatoria.html?id=${encodeURIComponent(evento.id)}">
                            ${evento.titulo}
                        </a>
                    </h3>

                    <p class="convocatoria-texto">${descripcion}</p>

                    ${fechaHtml}
                    ${cierreHtml}
                </div>

                <div class="convocatoria-accion">
                    ${categoriasHtml}

                    <a href="08-postulacion.html?evento=${encodeURIComponent(evento.id)}" class="boton-convocatoria">
                        Inscribir a mi agrupación
                    </a>
                </div>
            </article>
        `;
    });

    seccionConvocatorias.innerHTML = contenido;
}

async function cargarEventos() {
    try {
        eventosLista = await window.EscenaKDatos.obtenerEventos();

        eventosLista = eventosLista.filter(function(evento) {
            return evento.visibleEnEventos !== false;
        });

        mostrarCalendario(eventosLista);
        mostrarConvocatoriasAbiertas(eventosLista);

        if (inputBuscador) {
            inputBuscador.addEventListener("input", function() {
                const termino = normalizar(inputBuscador.value);

                if (termino === "") {
                    mostrarCalendario(eventosLista);
                    return;
                }

                const filtrados = eventosLista.filter(function(evento) {
                    let combinado = evento.titulo || "";
                    combinado += " " + (evento.subtitulo || "");
                    combinado += " " + (evento.descripcionBreve || "");
                    combinado += " " + (evento.descripcionDetallada || "");
                    combinado += " " + (evento.descripcion || "");

                    if (evento.lugar) {
                        combinado += " " + (evento.lugar.recinto || "");
                    }

                    return normalizar(combinado).includes(termino);
                });

                mostrarCalendario(filtrados);
            });
        }

    } catch (error) {
        contenedorCalendario.innerHTML = `<p>${error.message}</p>`;
    }
}

if (contenedorCalendario) {
    cargarEventos();
}