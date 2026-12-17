async function cargarEvento() {
    const fichaEl = document.querySelector(".ficha-evento");

    if (!fichaEl) {
        return;
    }

    const parametros = new URLSearchParams(window.location.search);
    const eventoId = parametros.get("id");

    try {
        const eventos = await window.EscenaKDatos.obtenerEventos();

        let evento = null;

        for (let i = 0; i < eventos.length; i++) {
            if (eventos[i].id === eventoId) {
                evento = eventos[i];
                break;
            }
        }

        if (!evento) {
            fichaEl.innerHTML = '<p>No se encontró el evento solicitado. Vuelve al <a href="05-eventos.html">calendario de eventos</a>.</p>';
            return;
        }

        // IMAGEN DEL EVENTO
        const portadaImg = fichaEl.querySelector(".evento-portada img");

        if (portadaImg) {
            if (evento.imagenBanner) {
                portadaImg.src = evento.imagenBanner;
                portadaImg.alt = "Portada del evento " + evento.titulo;
                portadaImg.parentElement.hidden = false;
            } else {
                portadaImg.parentElement.hidden = true;
            }
        }

        // TITULO Y SUBTITULO
        const titulo = fichaEl.querySelector(".evento-encabezado h1");
        const subtitulo = fichaEl.querySelector(".evento-encabezado h2");
        const organizador = fichaEl.querySelector(".evento-encabezado .organizador");

        if (titulo) {
            titulo.textContent = evento.titulo || "";
        }

        if (subtitulo) {
            if (evento.subtitulo) {
                subtitulo.textContent = evento.subtitulo;
                subtitulo.hidden = false;
            } else {
                subtitulo.hidden = true;
            }
        }

        if (organizador) {
            const datosOrganizador = evento.organizador || {};

            if (datosOrganizador.nombre) {
                organizador.innerHTML = "Organizado por <strong>" + datosOrganizador.nombre + "</strong>";

                if (datosOrganizador.descripcion) {
                    organizador.innerHTML += ", " + datosOrganizador.descripcion;
                }

                organizador.hidden = false;
            } else {
                organizador.textContent = "";
                organizador.hidden = true;
            }
        }

        // FECHA, HORA, PRECIO Y LUGAR
        const cajas = fichaEl.querySelectorAll(".datos-clave .dato-caja");

        if (cajas[0]) {
            const valor = cajas[0].querySelector(".dato-valor");

            if (valor) {
                if (evento.hora) {
                    valor.textContent = "A partir de las " + evento.hora;
                } else {
                    valor.textContent = "Por confirmar";
                }
            }
        }

        if (cajas[1]) {
            const valor = cajas[1].querySelector(".dato-valor");

            if (valor) {
                valor.textContent = evento.fecha || "Por confirmar";
            }
        }

        if (cajas[2]) {
            const valor = cajas[2].querySelector(".dato-valor");

            if (valor) {
                valor.textContent = evento.precioEntrada || "Consultar con organizador";
            }
        }

        if (cajas[3]) {
            const lugar = evento.lugar || {};
            const valor = cajas[3].querySelector(".dato-valor");
            const subvalor = cajas[3].querySelector(".dato-subvalor");

            if (valor) {
                valor.textContent = lugar.recinto || "Por confirmar";
            }

            if (subvalor) {
                let direccionCompleta = "";

                if (lugar.direccion) {
                    direccionCompleta = lugar.direccion;
                }

                if (lugar.ciudad) {
                    if (direccionCompleta) {
                        direccionCompleta += ", ";
                    }

                    direccionCompleta += lugar.ciudad;
                }

                subvalor.textContent = direccionCompleta;
            }
        }

        // DESCRIPCION DEL EVENTO
        const sobreEvento = fichaEl.querySelector(".sobre-evento");

        if (sobreEvento) {
            let descripcion = "";

            if (evento.descripcionDetallada) {
                descripcion = evento.descripcionDetallada;
            } else if (evento.descripcion) {
                descripcion = evento.descripcion;
            } else if (evento.descripcionBreve) {
                descripcion = evento.descripcionBreve;
            }

            sobreEvento.innerHTML = "<h3>SOBRE EL EVENTO</h3>";

            const parrafo = document.createElement("p");
            parrafo.textContent = descripcion;
            parrafo.style.whiteSpace = "pre-line";

            sobreEvento.appendChild(parrafo);
        }

        // CONVOCATORIA
        const cajaParticipar = fichaEl.querySelector(".caja-participar");

        if (cajaParticipar) {
            const enlaceConvocatoria = cajaParticipar.querySelector("a");

            if (evento.convocatoria && evento.convocatoria.abierta) {
                cajaParticipar.hidden = false;
                cajaParticipar.style.display = "";

                if (enlaceConvocatoria) {
                    enlaceConvocatoria.href = "07-detalle-convocatoria.html?id=" + encodeURIComponent(evento.id);
                }
            } else {
                cajaParticipar.hidden = true;
                cajaParticipar.style.display = "none";
            }
        }

        // CONTACTO DEL ORGANIZADOR
        const contactoLista = fichaEl.querySelector(".informacion-organizador .contacto-lista");
        const seccionOrganizador = fichaEl.querySelector(".informacion-organizador");

        if (contactoLista) {
            const datosOrganizador = evento.organizador || {};

            const campos = [
                ["WhatsApp", datosOrganizador.whatsapp, false],
                ["Grupo de WhatsApp", datosOrganizador.grupoWhatsapp, true],
                ["Facebook", datosOrganizador.facebook, true],
                ["TikTok", datosOrganizador.tiktok, true],
                ["Instagram", datosOrganizador.instagram, true],
                ["X (Twitter)", datosOrganizador.x, true],
                ["YouTube", datosOrganizador.youtube, true],
                ["Correo electrónico", datosOrganizador.correo, false],
                ["Otros", datosOrganizador.otros, false]
            ];

            contactoLista.innerHTML = "";

            let cantidadContactos = 0;

            for (let i = 0; i < campos.length; i++) {
                const etiqueta = campos[i][0];
                const valor = campos[i][1];
                const esEnlace = campos[i][2];

                if (valor) {
                    let contenido = valor;

                    if (esEnlace && /^https?:\/\//i.test(valor)) {
                        contenido = '<a href="' + valor + '" target="_blank" rel="noopener noreferrer">' + valor + '</a>';
                    }

                    contactoLista.innerHTML += "<p><strong>" + etiqueta + ":</strong><span>" + contenido + "</span></p>";

                    cantidadContactos++;
                }
            }

            if (seccionOrganizador) {
                if (cantidadContactos > 0) {
                    seccionOrganizador.hidden = false;
                } else {
                    seccionOrganizador.hidden = true;
                }
            }
        }

    } catch (error) {
        fichaEl.innerHTML = "<p>" + error.message + "</p>";
    }
}

cargarEvento();