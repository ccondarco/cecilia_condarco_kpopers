window.EscenaKDatos = (function() {

    async function obtenerEventos() {
        const respuesta = await fetch("./data/eventos.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar data/eventos.json");
        }

        const datos = await respuesta.json();

        if (Array.isArray(datos.eventos)) {
            return datos.eventos;
        } else {
            return [];
        }
    }

    async function obtenerPostulaciones() {
        const respuesta = await fetch("./data/postulaciones.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar data/postulaciones.json");
        }

        const datos = await respuesta.json();

        if (Array.isArray(datos.postulaciones)) {
            return datos.postulaciones;
        } else {
            return [];
        }
    }

    async function obtenerArtistas() {
        const respuesta = await fetch("./data/artistas.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar data/artistas.json");
        }

        const datos = await respuesta.json();

        if (Array.isArray(datos.artistas)) {
            return datos.artistas;
        } else {
            return [];
        }
    }

    function parsearFechaEvento(fechaTexto) {
        const meses = {
            enero: 0,
            febrero: 1,
            marzo: 2,
            abril: 3,
            mayo: 4,
            junio: 5,
            julio: 6,
            agosto: 7,
            septiembre: 8,
            octubre: 9,
            noviembre: 10,
            diciembre: 11
        };

        const limpio = fechaTexto.toLowerCase().trim();
        const resultado = limpio.match(/(\d{1,2})\s+de\s+([a-záéíóú]+)(?:\s+de\s+(\d{4}))?/i);

        if (!resultado) {
            return {
                mesTexto: "EVENTO",
                diaTexto: "—",
                fechaObj: null
            };
        }

        const dia = parseInt(resultado[1], 10);

        const nombreMes = resultado[2]
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

        let anio = 2026;

        if (resultado[3]) {
            anio = parseInt(resultado[3], 10);
        }

        let mes = meses[nombreMes];

        if (mes === undefined) {
            return {
                mesTexto: "EVENTO",
                diaTexto: "—",
                fechaObj: null
            };
        }

        return {
            mesTexto: nombreMes.toUpperCase(),
            diaTexto: String(dia).padStart(2, "0"),
            fechaObj: new Date(anio, mes, dia)
        };
    }

    function formatearCanciones(canciones) {
        if (Array.isArray(canciones)) {
            return canciones.join(", ");
        } else if (canciones) {
            return canciones;
        } else {
            return "—";
        }
    }

    return {
        obtenerEventos,
        obtenerPostulaciones,
        obtenerArtistas,
        parsearFechaEvento,
        formatearCanciones
    };

})();