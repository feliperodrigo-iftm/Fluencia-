const btnTema = document.getElementById("btn-tema");
const htmlEl = document.documentElement;

const temaSalvo = localStorage.getItem("fluencia_tema") || "claro";
aplicarTema(temaSalvo);

function aplicarTema(tema) {
    htmlEl.setAttribute("data-tema", tema);
    localStorage.setItem("fluencia_tema", tema);
    if (btnTema) {
        const ehEscuro = tema === "escuro";
        btnTema.textContent = ehEscuro ? "Tema Claro" : "Tema Escuro";
        btnTema.setAttribute("aria-pressed", String(ehEscuro));
    }
}

if (btnTema) {
    btnTema.addEventListener("click", () => {
        const temaAtual = htmlEl.getAttribute("data-tema");
        aplicarTema(temaAtual === "escuro" ? "claro" : "escuro");
    });
}

const btnMenu = document.getElementById("btn-menu");
const menuLista = document.getElementById("menu-lista");
const mediaMobile = window.matchMedia("(max-width: 768px)");

function ajustarMenuPorTela(e) {
    if (!btnMenu || !menuLista) return;

    if (e.matches) {
        btnMenu.hidden = false;
        menuLista.hidden = true;
        btnMenu.setAttribute("aria-expanded", "false");
    } else {
        btnMenu.hidden = true;
        menuLista.hidden = false;
        btnMenu.setAttribute("aria-expanded", "true");
    }
}

ajustarMenuPorTela(mediaMobile);
mediaMobile.addEventListener("change", ajustarMenuPorTela);

if (btnMenu && menuLista) {
    btnMenu.addEventListener("click", () => {
        const estaAberto = btnMenu.getAttribute("aria-expanded") === "true";
        btnMenu.setAttribute("aria-expanded", String(!estaAberto));
        menuLista.hidden = estaAberto;
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && mediaMobile.matches && btnMenu.getAttribute("aria-expanded") === "true") {
            btnMenu.setAttribute("aria-expanded", "false");
            menuLista.hidden = true;
            btnMenu.focus();
        }
    });
}