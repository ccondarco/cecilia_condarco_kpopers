
const mainPerfil = document.querySelector("main");
const tabsBotones = document.querySelectorAll(".perfil-tabs button[data-target]");
const vistasPerfil = document.querySelectorAll(".perfil-vista");

// CANTIDAD DE INTEGRANTES
function textoCantidadIntegrantes(artista) {
    if (artista.esSolista || artista.integrantesCantidad === 1) {
        return "Solista";
    } else if (typeof artista.integrantesCantidad === "number") {
        return `${artista.integrantesCantidad} integrantes`;
    } else {
        return "Agrupación";
    }
}

// MOSTRAR CABECERA DEL PERFIL
function mostrarCabecera(artista) {
    document.title = `La Escena K | ${artista.nombre}`;

    document.querySelector(".breadcrumb span:last-child").textContent = artista.nombre;

    const fotoPerfil = document.querySelector(".foto-perfil-grupo");

    if (artista.fotoPerfil) {
        fotoPerfil.innerHTML = `<img src="${artista.fotoPerfil}" alt="${artista.nombre}">`;
    } else {
        fotoPerfil.innerHTML = "";
    }

    document.querySelector(".perfil-datos h1").textContent = artista.nombre;

    let anio = "";

    if (artista.anioFormacion) {
        anio = ` · Desde ${artista.anioFormacion}`;
    }

    document.querySelector(".perfil-datos p").innerHTML = `${artista.ciudad} · ${textoCantidadIntegrantes(artista)}${anio}`;

    const etiquetas = document.querySelector(".etiquetas");
    etiquetas.innerHTML = "";

    if (artista.estilos) {
        artista.estilos.forEach(estilo => {
        etiquetas.innerHTML += `<span>${estilo}</span>`;
        });
    }
}

// MOSTRAR FOTOGRAFÍAS DESTACADAS
function mostrarGaleriaDestacada(artista) {
    const fotos = artista.fotosDestacadas || [];
    const fotoPrincipal = document.querySelector(".foto-principal");
    const fotosSecundarias = document.querySelector(".fotos-secundarias");

    if (fotos[0]) {
        fotoPrincipal.innerHTML = `<img src="${fotos[0]}" alt="${artista.nombre}">`;
    } else {
        fotoPrincipal.innerHTML = "";
    }

    fotosSecundarias.innerHTML = "";

    for (let i = 1; i < fotos.length && i < 4; i++) {
        fotosSecundarias.innerHTML += `<div><img src="${fotos[i]}" alt="${artista.nombre}"></div>`;
    }
}

// MOSTRAR DESCRIPCIÓN
function mostrarDescripcion(artista) {
    const descripcion = document.querySelector(".descripcion-cuerpo");

    descripcion.style.whiteSpace = "pre-line";
    descripcion.textContent = artista.descripcion || "";
}

// MOSTRAR INTEGRANTES
function mostrarIntegrantes(artista) {
    const lista = document.querySelector(".integrantes-lista");
    const integrantes = artista.integrantes || [];

    if (integrantes.length === 0) {
        lista.innerHTML = "<p>No hay integrantes registrados por el momento.</p>";
    } else {
        lista.innerHTML = "";

        integrantes.forEach(integrante => {
        let foto = "";

        if (integrante.foto) {
            foto = `<img src="${integrante.foto}" alt="${integrante.nombre}">`;
        }

        let edad = "";

        if (integrante.edad) {
            edad = `<span>· ${integrante.edad} años</span>`;
        }

        let roles = "";

        if (Array.isArray(integrante.rol)) {
            roles = integrante.rol.join(" | ");
        } else if (integrante.rol) {
            roles = integrante.rol;
        }

        lista.innerHTML += `
            <article class="integrante-card">
            <div class="integrante-foto">
                ${foto}
            </div>

            <div class="integrante-info">
                <h3>${integrante.nombre} ${edad}</h3>
                <p>${integrante.presentacion || ""}</p>
                <h4>${roles}</h4>
            </div>
            </article>
        `;
        });
    }
}

// MOSTRAR CONTACTOS
function mostrarContacto(artista) {
    const contacto = artista.contacto || {};
    const lista = document.querySelector(".contacto-lista");

    lista.innerHTML = "";

    if (contacto.whatsapp) {
        const numero = contacto.whatsapp.replace(/\D/g, "");

        lista.innerHTML += `
        <p>
            <strong>WhatsApp:</strong>
            ${contacto.whatsapp}
            </a>
        </p>
        `;
    }

    if (contacto.instagram) {
        lista.innerHTML += `
        <p><strong>Instagram:</strong>
            <a href="${contacto.instagram}" target="_blank">${contacto.instagram}</a>
        </p>
        `;
    }

    if (contacto.tiktok) {
        lista.innerHTML += `
        <p><strong>TikTok:</strong>
            <a href="${contacto.tiktok}" target="_blank">${contacto.tiktok}</a>
        </p>
        `;
    }

    if (contacto.youtube) {
        lista.innerHTML += `
        <p><strong>YouTube:</strong>
            <a href="${contacto.youtube}" target="_blank">${contacto.youtube}</a>
        </p>
        `;
    }

    if (contacto.facebook) {
        lista.innerHTML += `
        <p><strong>Facebook:</strong>
            <a href="${contacto.facebook}" target="_blank">${contacto.facebook}</a>
        </p>
        `;
    }

    if (contacto.x) {
        lista.innerHTML += `
        <p><strong>X:</strong>
            <a href="${contacto.x}" target="_blank">${contacto.x}</a>
        </p>
        `;
    }

    if (contacto.correo) {
        lista.innerHTML += `
        <p><strong>Correo electrónico:</strong>
            <a href="mailto:${contacto.correo}">${contacto.correo}</a>
        </p>
        `;
    }

    if (contacto.otros) {
        lista.innerHTML += `<p><strong>Otros:</strong> ${contacto.otros}</p>`;
    }

    if (lista.innerHTML === "") {
        lista.innerHTML = "<p>Sin datos de contacto registrados.</p>";
    }
}

// BOTONES VER MÁS
function configurarBoton(selector, limite, boton) {
    const elementos = document.querySelectorAll(selector);

    if (!boton) {
        return;
    }

    if (elementos.length <= limite) {
        boton.hidden = true;
    } else {
        elementos.forEach((elemento, indice) => {
        if (indice < limite) {
            elemento.style.display = "";
        } else {
            elemento.style.display = "none";
        }
        });

        boton.onclick = () => {
        elementos.forEach(elemento => {
            elemento.style.display = "";
        });

        boton.hidden = true;
        };
    }
}

// MOSTRAR PORTAFOLIO
function mostrarPortafolio(artista) {
    const portafolio = artista.portafolio || {};
    const fotos = portafolio.fotografias || [];
    const videos = portafolio.videos || [];

    const descripcion = document.querySelector(".descripcion-portafolio");
    descripcion.textContent = portafolio.descripcion || "";
    descripcion.style.whiteSpace = "pre-line";

    document.querySelector(".titulo-galeria-fotos").textContent = portafolio.tituloFotos || "Mis fotos";
    document.querySelector(".titulo-galeria-videos").textContent = portafolio.tituloVideos || "Mis videos";

    // MOSTRAR FOTOGRAFÍAS
    const galeriaFotos = document.querySelector(".galeria-fotografias");
    galeriaFotos.innerHTML = "";

    let fotosValidas = 0;

    fotos.forEach(foto => {
        if (foto && foto.ruta) {
        galeriaFotos.innerHTML += `
            <div class="fotografia-portafolio">
            <img src="${foto.ruta}" alt="${foto.descripcion || artista.nombre}">
            </div>
        `;

        fotosValidas++;
        }
    });

    if (fotosValidas === 0) {
        galeriaFotos.innerHTML = "<p>Aún no hay fotografías.</p>";
    }

    // MOSTRAR VIDEOS
    const galeriaVideos = document.querySelector(".galeria-videos");
    galeriaVideos.innerHTML = "";

    let videosValidos = 0;

    videos.forEach(video => {
        if (video && video.ruta) {
        let descripcionVideo = "";

        if (video.descripcion) {
            descripcionVideo = `<p class="video-descripcion">${video.descripcion}</p>`;
        }

        galeriaVideos.innerHTML += `
            <div class="video-portafolio">
            <video src="${video.ruta}" controls preload="metadata"></video>
            ${descripcionVideo}
            </div>
        `;

        videosValidos++;
        }
    });

    if (videosValidos === 0) {
        galeriaVideos.innerHTML = "<p>Aún no hay videos.</p>";
    }

    // BOTONES VER MÁS
    configurarBoton(".galeria-fotografias .fotografia-portafolio", 6, document.querySelector(".btn-ver-mas-fotos"));
    configurarBoton(".galeria-videos .video-portafolio", 2, document.querySelector(".btn-ver-mas-videos"));
}

// MOSTRAR TODO EL PERFIL
function mostrarPerfil(artista) {
    mostrarCabecera(artista);
    mostrarGaleriaDestacada(artista);
    mostrarDescripcion(artista);
    mostrarIntegrantes(artista);
    mostrarContacto(artista);
    mostrarPortafolio(artista);
}

// CAMBIAR ENTRE PESTAÑAS CON ANIMACIÓN
function cambiarVista(targetId) {
    const vistaActual = Array.from(vistasPerfil).find(vista => !vista.hidden);
    const siguienteVista = document.getElementById(targetId);

    if (!siguienteVista || vistaActual === siguienteVista) {
        return;
    }

    tabsBotones.forEach(boton => {
        boton.classList.toggle("tab-activa", boton.dataset.target === targetId);
    });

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

tabsBotones.forEach(boton => {
    boton.addEventListener("click", () => {
        cambiarVista(boton.dataset.target);
    });
});

async function cargarPerfilArtista() {
    const id = new URLSearchParams(window.location.search).get("id");

    if (!id) {
        mainPerfil.innerHTML = `
        <div class="perfil-artista">
            <p>Selecciona un artista desde <a href="02-menu-artistas.html">Explorar Artistas</a>.</p>
        </div>
        `;
        return;
    }

    const respuesta = await fetch("./data/artistas.json");

    if (!respuesta.ok) {
        throw new Error("No se pudieron cargar los artistas.");
    }

    const datos = await respuesta.json();
    const artista = datos.artistas.find(item => item.id === id);

    if (!artista) {
        mainPerfil.innerHTML = `
        <div class="perfil-artista">
            <p>No se encontró el artista solicitado. <a href="02-menu-artistas.html">Volver al directorio</a>.</p>
        </div>
        `;
        return;
    }

    mostrarPerfil(artista);
}

cargarPerfilArtista().catch(error => {
    mainPerfil.innerHTML = `<div class="perfil-artista"><p>${error.message}</p></div>`;
});