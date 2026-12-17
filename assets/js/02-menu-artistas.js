const gridArtistas = document.querySelector(".artistas-grid");
const inputBuscador = document.querySelector(".buscador input");
const botonesFiltro = document.querySelectorAll(".filtros button");
const infoPagina = document.querySelector(".paginacion p");
const enlaceSiguiente = document.querySelector(".paginacion a");

const POR_PAGINA = 3;

let todosLosArtistas = [];
let filtroActual = "Todos";
let textoBusqueda = "";
let paginaActual = 1;

// FILTRAR ARTISTAS
function obtenerArtistasFiltrados() {
    let artistasFiltrados = [];

    for (let artista of todosLosArtistas) {
        let coincideTipo = false;

        if (filtroActual === "Todos") {
            coincideTipo = true;
        } else if (filtroActual === "Agrupaciones" && !artista.esSolista) {
            coincideTipo = true;
        } else if (filtroActual === "Solistas" && artista.esSolista) {
            coincideTipo = true;
        }

        let nombre = artista.nombre.toLowerCase();
        let ciudad = artista.ciudad.toLowerCase();

        let coincideTexto = false;

        if (nombre.includes(textoBusqueda) || ciudad.includes(textoBusqueda)) {
            coincideTexto = true;
        }

        if (coincideTipo && coincideTexto) {
            artistasFiltrados.push(artista);
        }
    }
    return artistasFiltrados;
}

// MOSTRAR CANTIDAD DE INTEGRANTES
function textoIntegrantes(artista) {
    if (artista.esSolista || artista.integrantesCantidad === 1) {
        return "Solista";
    } else if (typeof artista.integrantesCantidad === "number") {
        return artista.integrantesCantidad + " integrantes";
    } else {
        return "Agrupación";
    }
}

// MOSTRAR ARTISTAS
function renderizarDirectorio() {
    let artistasFiltrados = obtenerArtistasFiltrados();

    let totalPaginas = Math.ceil(artistasFiltrados.length / POR_PAGINA);

    if (totalPaginas === 0) {
        totalPaginas = 1;
    }

    if (paginaActual > totalPaginas) {
        paginaActual = totalPaginas;
    }

    let inicio = (paginaActual - 1) * POR_PAGINA;
    let artistasPagina = artistasFiltrados.slice(inicio, inicio + POR_PAGINA);

    if (artistasPagina.length === 0) {
        gridArtistas.innerHTML = "<p>No se encontraron artistas con ese filtro.</p>";
    } else {
        gridArtistas.innerHTML = "";

        for (let artista of artistasPagina) {
            let foto = artista.fotoPerfil;

            if (!foto) {
                foto = "assets/images/foto-perfil-gwiyomiqueens.jpg";
            }

            let estilosHtml = "";

            for (let estilo of artista.estilos) {
                estilosHtml += `<span>${estilo}</span>`;
            }

            let tarjeta = `
                <article class="artista-card">
                    <div class="artista-imagen">
                        <img src="${foto}" alt="Fotografía de perfil de ${artista.nombre}">
                    </div>

                    <div class="artista-informacion">
                        <h3>${artista.nombre}</h3>

                        <p class="artista-datos">
                            ${artista.ciudad} <span>·</span> ${textoIntegrantes(artista)}
                        </p>

                        <div class="etiquetas">
                            ${estilosHtml}
                        </div>
                    </div>

                    <a href="03-perfil-artista.html?id=${encodeURIComponent(artista.id)}" class="ver-perfil">
                        Ver perfil <span>→</span>
                    </a>
                </article>
            `;

            gridArtistas.innerHTML += tarjeta;
        }
    }

    infoPagina.textContent = "Página " + paginaActual + " de " + totalPaginas;

    if (totalPaginas <= 1) {
        enlaceSiguiente.textContent = "";
        enlaceSiguiente.setAttribute("aria-disabled", "true");
    } else if (paginaActual < totalPaginas) {
        enlaceSiguiente.textContent = "Siguiente";
        enlaceSiguiente.removeAttribute("aria-disabled");
    } else {
        enlaceSiguiente.textContent = "Anterior";
        enlaceSiguiente.removeAttribute("aria-disabled");
    }
}

// BOTONES DE FILTRO
botonesFiltro.forEach(function(boton) {
    boton.addEventListener("click", function() {

        botonesFiltro.forEach(function(b) {
            b.classList.remove("filtro-activo");
        });

        boton.classList.add("filtro-activo");

        filtroActual = boton.textContent.trim();
        paginaActual = 1;

        renderizarDirectorio();
    });
});

// BUSCADOR
inputBuscador.addEventListener("input", function() {
    textoBusqueda = inputBuscador.value.trim().toLowerCase();

    paginaActual = 1;

    renderizarDirectorio();
});

// PAGINACIÓN
enlaceSiguiente.addEventListener("click", function(evento) {
    evento.preventDefault();

    let artistasFiltrados = obtenerArtistasFiltrados();
    let totalPaginas = Math.ceil(artistasFiltrados.length / POR_PAGINA);

    if (totalPaginas <= 1) {
        return;
    }

    if (paginaActual < totalPaginas) {
        paginaActual++;
    } else {
        paginaActual--;
    }

    renderizarDirectorio();
});

async function cargarArtistas() {
    try {
        let respuesta = await fetch("./data/artistas.json");

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los artistas.");
        }

        let datos = await respuesta.json();

        todosLosArtistas = datos.artistas;

        renderizarDirectorio();

    } catch (error) {
        gridArtistas.textContent = error.message;
    }
}
cargarArtistas();