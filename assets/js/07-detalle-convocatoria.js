async function cargarConvocatoria() {
    const fichaEl = document.querySelector(".ficha-convocatoria");

    if (!fichaEl) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const eventoId = params.get("id") || params.get("evento");

    try {
        const eventos = await window.EscenaKDatos.obtenerEventos();

        let evento = null;

        if (eventoId) {
            evento = eventos.find((e) => e.id === eventoId);
        } else {
            evento = eventos.find((e) => e.convocatoria && e.convocatoria.abierta);
        }

        if (!evento) {
            fichaEl.innerHTML = '<p>No se encontró la convocatoria solicitada. Vuelve a <a href="05-eventos.html">Eventos y Convocatorias</a>.</p>';
            return;
        }

        const conv = evento.convocatoria || {};

        const h1 = fichaEl.querySelector(".convocatoria-encabezado h1");
        const h2 = fichaEl.querySelector(".convocatoria-encabezado h2");
        const metaEl = fichaEl.querySelector(".convocatoria-encabezado .convocatoria-meta");
        const orgEl = fichaEl.querySelector(".convocatoria-encabezado .organizador");

        if (h1) {
            h1.textContent = evento.titulo || "";
        }

        if (h2) {
            h2.textContent = evento.subtitulo || "";

            if (evento.subtitulo) {
                h2.hidden = false;
            } else {
                h2.hidden = true;
            }
        }

        if (metaEl) {
            let ciudad = "La Paz, Bolivia";

            if (evento.lugar && evento.lugar.ciudad) {
                ciudad = evento.lugar.ciudad;
            }

            if (ciudad.includes("Bolivia")) {
                metaEl.textContent = ciudad;
            } else {
                metaEl.textContent = ciudad + ", Bolivia";
            }
        }

        if (orgEl) {
            const org = evento.organizador || {};

            if (org.nombre) {
                orgEl.innerHTML = `Organizado por <strong>${org.nombre}</strong>`;

                if (org.descripcion) {
                    orgEl.innerHTML += `, ${org.descripcion}`;
                }

                orgEl.hidden = false;
            } else {
                orgEl.innerHTML = "";
                orgEl.hidden = true;
            }
        }

        const portadaImg = fichaEl.querySelector(".convocatoria-portada img");

        if (portadaImg) {
            if (evento.imagenBanner) {
                portadaImg.src = evento.imagenBanner;
                portadaImg.alt = `Imagen de la convocatoria ${evento.titulo}`;
                portadaImg.parentElement.hidden = false;
            } else {
                portadaImg.parentElement.hidden = true;
            }
        }

        const bloques = fichaEl.querySelectorAll(".bloque-convocatoria");

        // SOBRE LA CONVOCATORIA
        if (bloques[0]) {
            let textoSobre = "";

            if (conv.descripcionDetallada) {
                textoSobre = conv.descripcionDetallada;
            } else if (conv.descripcion) {
                textoSobre = conv.descripcion;
            } else if (conv.descripcionBreve) {
                textoSobre = conv.descripcionBreve;
            } else if (evento.descripcionDetallada) {
                textoSobre = evento.descripcionDetallada;
            } else if (evento.descripcionBreve) {
                textoSobre = evento.descripcionBreve;
            } else if (evento.descripcion) {
                textoSobre = evento.descripcion;
            }

            bloques[0].hidden = !textoSobre;

            if (textoSobre) {
                bloques[0].innerHTML = `
                    <h3>SOBRE LA CONVOCATORIA</h3>
                    <p>${textoSobre}</p>
                `;
            } else {
                bloques[0].innerHTML = "";
            }
        }

        // CATEGORÍAS DE PARTICIPACIÓN
        if (bloques[1]) {
            let categorias = [];

            if (Array.isArray(conv.categoriasParticipacion)) {
                categorias = conv.categoriasParticipacion.filter((categoria) => {
                    return categoria && (categoria.nombre || categoria.descripcion);
                });
            }

            bloques[1].hidden = categorias.length === 0;

            if (categorias.length > 0) {
                let categoriasHtml = "";

                categorias.forEach((categoria) => {
                    categoriasHtml += `
                        <div class="categoria-caja">
                            <h4>${categoria.nombre || ""}</h4>
                            <p>${categoria.descripcion || ""}</p>
                        </div>
                    `;
                });

                bloques[1].innerHTML = `
                    <h3>CATEGORÍAS DE PARTICIPACIÓN</h3>
                    <div class="categorias-lista">
                        ${categoriasHtml}
                    </div>
                `;
            } else {
                bloques[1].innerHTML = "";
            }
        }

        // REQUISITOS
        if (bloques[2]) {
            let requisitos = [];

            if (Array.isArray(conv.requisitos)) {
                requisitos = conv.requisitos.filter(Boolean);
            }

            bloques[2].hidden = requisitos.length === 0;

            if (requisitos.length > 0) {
                let requisitosHtml = "";

                requisitos.forEach((requisito) => {
                    requisitosHtml += `<li>${requisito}</li>`;
                });

                bloques[2].innerHTML = `
                    <h3>REQUISITOS</h3>
                    <ul>${requisitosHtml}</ul>
                `;
            } else {
                bloques[2].innerHTML = "";
            }
        }

        // REQUISITOS DE AUDIO
        if (bloques[3]) {
            const audio = conv.requisitosAudio || {};

            const itemsAudio = [
                ["Formato", audio.formato],
                ["Calidad recomendada", audio.calidadRecomendada],
                ["Tamaño máximo del archivo", audio.tamanoMaximo],
                ["Duración máxima", audio.duracionMaxima]
            ];

            let audioHtml = "";
            let notasHtml = "";

            itemsAudio.forEach((item) => {
                if (item[1]) {
                    audioHtml += `<li><strong>${item[0]}:</strong> ${item[1]}</li>`;
                }
            });

            if (Array.isArray(audio.notasImportantes)) {
                audio.notasImportantes.forEach((nota) => {
                    if (nota) {
                        notasHtml += `<li>${nota}</li>`;
                    }
                });
            }

            if (audioHtml || notasHtml) {
                bloques[3].hidden = false;

                bloques[3].innerHTML = `
                    <h3>REQUISITOS DE AUDIO</h3>
                    ${audioHtml ? `<ul>${audioHtml}</ul>` : ""}
                    ${notasHtml ? `
                        <p class="subbloque-titulo"><strong>Importante:</strong></p>
                        <ul>${notasHtml}</ul>
                    ` : ""}
                `;
            } else {
                bloques[3].hidden = true;
                bloques[3].innerHTML = "";
            }
        }

        // MATERIAL SOLICITADO
        if (bloques[4]) {
            const material = conv.materialSolicitado || "";

            bloques[4].hidden = !material;

            if (material) {
                bloques[4].innerHTML = `
                    <h3>MATERIAL SOLICITADO</h3>
                    <p>${material}</p>
                `;
            } else {
                bloques[4].innerHTML = "";
            }
        }

        // FECHAS IMPORTANTES
        if (bloques[5]) {
            const fechas = conv.fechasImportantes || {};

            let fechasHtml = "";

            if (fechas.cierreInscripciones) {
                fechasHtml += `
                    <p>
                        <span>Cierre de inscripciones</span>
                        <strong>${fechas.cierreInscripciones}</strong>
                    </p>
                `;
            }

            if (fechas.fechaPresentacion) {
                fechasHtml += `
                    <p>
                        <span>Fecha de presentación</span>
                        <strong>${fechas.fechaPresentacion}</strong>
                    </p>
                `;
            }

            if (fechasHtml) {
                bloques[5].hidden = false;

                bloques[5].innerHTML = `
                    <h3>FECHAS IMPORTANTES</h3>
                    <div class="fechas-lista">
                        ${fechasHtml}
                    </div>
                `;
            } else {
                bloques[5].hidden = true;
                bloques[5].innerHTML = "";
            }
        }

        // BOTÓN PARA PARTICIPAR
        const cajaParticipar = fichaEl.querySelector(".caja-participar");

        if (cajaParticipar) {
            if (conv.abierta) {
                cajaParticipar.hidden = false;
            } else {
                cajaParticipar.hidden = true;
            }

            const enlacePostular = cajaParticipar.querySelector("a");

            if (enlacePostular) {
                enlacePostular.href = `08-postulacion.html?evento=${encodeURIComponent(evento.id)}`;
            }
        }

    } catch (err) {
        fichaEl.innerHTML = `<p>${err.message}</p>`;
    }
}

cargarConvocatoria();