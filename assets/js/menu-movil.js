const botonMenu = document.querySelector(".menu-hamburguesa");
const navegacion = document.querySelector(".main-navigation");

if (botonMenu && navegacion) {
    botonMenu.addEventListener("click", () => {
        navegacion.classList.toggle("abierto");
    });

    const enlaces = navegacion.querySelectorAll("a");
    for (const enlace of enlaces) {
        enlace.addEventListener("click", () => {
            navegacion.classList.remove("abierto");
        });
    }
}