let todosOsCursos = [];
let favoritos = JSON.parse(localStorage.getItem("fluencia_favoritos")) || [];

// Referências do DOM
const listaCursosEl = document.getElementById("lista-cursos");
const templateCurso = document.getElementById("template-curso");
const buscaInput = document.getElementById("busca-texto");
const filtroCategoriaSelect = document.getElementById("filtro-categoria");
const ordenacaoSelect = document.getElementById("ordenacao");
const apenasFavoritosCheck = document.getElementById("apenas-favoritos");

const contadorResultadosEl = document.getElementById("contador-resultados");
const contadorFavoritosEl = document.getElementById("contador-favoritos");
const mensagemErroEl = document.getElementById("mensagem-erro");
const mensagemVaziaEl = document.getElementById("mensagem-vazia");

const resumoTotalEl = document.getElementById("resumo-total");
const resumoHorasTotalEl = document.getElementById("resumo-horas-total");
const resumoHorasMediaEl = document.getElementById("resumo-horas-media");
const resumoCertificadosEl = document.getElementById("resumo-certificados");

async function carregarCursos() {
    try {
        const r = await fetch("dados.json");
        if (!r.ok) {
            throw new Error(`Não foi possível carregar os dados (Erro ${r.status}).`);
        }

        todosOsCursos = await r.json();
        preencherCategorias(todosOsCursos);
        atualizarContadorFavoritos();
        aplicarFiltrosEOrdenacao();
    } catch (erro) {
        contadorResultadosEl.textContent = "";
        mensagemErroEl.textContent = "Ops! Não conseguimos carregar o catálogo de idiomas no momento. Tente recarregar a página.";
        mensagemErroEl.hidden = false;
        console.error(erro);
    }
}

function preencherCategorias(cursos) {
    const categoriasUnicas = [...new Set(cursos.map((curso) => curso.categoria))];

    categoriasUnicas.forEach((categoria) => {
        const option = document.createElement("option");
        option.value = categoria;
        option.textContent = categoria;
        filtroCategoriaSelect.appendChild(option);
    });
}

function aplicarFiltrosEOrdenacao() {
    const termoBusca = buscaInput.value.trim().toLowerCase();
    const categoriaSelecionada = filtroCategoriaSelect.value;
    const criterioOrdenacao = ordenacaoSelect.value;
    const somenteFavoritos = apenasFavoritosCheck.checked;

    const filtrados = todosOsCursos.filter((curso) => {
        const bateTexto =
            curso.titulo.toLowerCase().includes(termoBusca) ||
            curso.nivel.toLowerCase().includes(termoBusca) ||
            curso.pratica.foco.toLowerCase().includes(termoBusca);

        const bateCategoria =
            categoriaSelecionada === "todos" || curso.categoria === categoriaSelecionada;

        const bateFavorito =
            !somenteFavoritos || favoritos.includes(curso.id);

        return bateTexto && bateCategoria && bateFavorito;
    });

    filtrados.sort((a, b) => {
        if (criterioOrdenacao === "titulo-asc") return a.titulo.localeCompare(b.titulo);
        if (criterioOrdenacao === "titulo-desc") return b.titulo.localeCompare(a.titulo);
        if (criterioOrdenacao === "horas-asc") return a.cargaHoraria - b.cargaHoraria;
        if (criterioOrdenacao === "horas-desc") return b.cargaHoraria - a.cargaHoraria;
        return 0;
    });

    atualizarResumo(filtrados);
    renderizarCursos(filtrados);
}

function atualizarResumo(lista) {
    const estatisticas = lista.reduce(
        (acc, curso) => {
            acc.total += 1;
            acc.horas += curso.cargaHoraria;
            if (curso.certificado) acc.certificados += 1;
            return acc;
        },
        { total: 0, horas: 0, certificados: 0 }
    );

    const mediaHoras = estatisticas.total > 0
        ? (estatisticas.horas / estatisticas.total).toFixed(1)
        : "0";

    resumoTotalEl.textContent = estatisticas.total;
    resumoHorasTotalEl.textContent = estatisticas.horas;
    resumoHorasMediaEl.textContent = mediaHoras;
    resumoCertificadosEl.textContent = estatisticas.certificados;
}

function renderizarCursos(lista) {
    listaCursosEl.replaceChildren();

    contadorResultadosEl.textContent =
        lista.length === 1
            ? "1 curso encontrado."
            : `${lista.length} cursos encontrados.`;

    if (lista.length === 0) {
        mensagemVaziaEl.hidden = false;
        return;
    }

    mensagemVaziaEl.hidden = true;

    lista.forEach((curso) => {
        const clone = templateCurso.content.cloneNode(true);

        clone.querySelector(".badge-categoria").textContent = curso.categoria;

        const badgeCertificado = clone.querySelector(".badge-certificado");
        badgeCertificado.textContent = curso.certificado ? "Com Certificado" : "Estudo Livre";
        badgeCertificado.classList.add(curso.certificado ? "com-certificado" : "sem-certificado");

        clone.querySelector(".curso-titulo").textContent = curso.titulo;
        clone.querySelector(".curso-nivel").textContent = `Nível: ${curso.nivel}`;
        clone.querySelector(".curso-horas").textContent = `Carga horária: ${curso.cargaHoraria} horas`;
        clone.querySelector(".curso-pratica").textContent =
            `Foco: ${curso.pratica.foco} (${curso.pratica.modalidade})`;

        const containerHabilidades = clone.querySelector(".curso-habilidades");
        curso.habilidades.forEach((hab) => {
            const tag = document.createElement("span");
            tag.className = "tag-habilidade";
            tag.textContent = hab;
            containerHabilidades.appendChild(tag);
        });

        const btnFavorito = clone.querySelector(".btn-favorito");
        const ehFavorito = favoritos.includes(curso.id);
        btnFavorito.textContent = ehFavorito ? "★ Favoritado" : "☆ Favoritar";
        btnFavorito.setAttribute("aria-pressed", ehFavorito);
        if (ehFavorito) btnFavorito.classList.add("favoritado");

        btnFavorito.addEventListener("click", () => alternarFavorito(curso.id));

        listaCursosEl.appendChild(clone);
    });
}

function alternarFavorito(idCurso) {
    if (favoritos.includes(idCurso)) {
        favoritos = favoritos.filter((id) => id !== idCurso);
    } else {
        favoritos.push(idCurso);
    }

    localStorage.setItem("fluencia_favoritos", JSON.stringify(favoritos));
    atualizarContadorFavoritos();
    aplicarFiltrosEOrdenacao();
}

function atualizarContadorFavoritos() {
    contadorFavoritosEl.textContent = favoritos.length;
}

buscaInput.addEventListener("input", aplicarFiltrosEOrdenacao);
filtroCategoriaSelect.addEventListener("change", aplicarFiltrosEOrdenacao);
ordenacaoSelect.addEventListener("change", aplicarFiltrosEOrdenacao);
apenasFavoritosCheck.addEventListener("change", aplicarFiltrosEOrdenacao);

carregarCursos();