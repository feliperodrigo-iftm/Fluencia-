let todosOsCursos = [];
let favoritos = JSON.parse(localStorage.getItem("fluencia_favoritos")) || [];
let categoriaSelecionada = "todos";

const listaCursosEl = document.getElementById("lista-cursos");
const templateCurso = document.getElementById("template-curso");
const buscaInput = document.getElementById("busca-texto");
const botoesCategoriaEl = document.getElementById("botoes-categoria");
const ordenacaoSelect = document.getElementById("ordenacao");
const apenasFavoritosCheck = document.getElementById("apenas-favoritos");

const contadorResultadosEl = document.getElementById("contador-resultados");
const contadorFavoritosEl = document.getElementById("contador-favoritos");
const mensagemErroEl = document.getElementById("mensagem-erro");
const mensagemVaziaEl = document.getElementById("mensagem-vazia");

const resumoTotalEl = document.getElementById("resumo-total");
const resumoHorasTotalEl = document.getElementById("resumo-horas-total");
const resumoHorasMediaEl = document.getElementById("resumo-horas-media");
const resumoAudioEl = document.getElementById("resumo-audio");

const modalDetalhes = document.getElementById("modal-detalhes");
const modalTitulo = document.getElementById("modal-titulo");
const modalImg = document.getElementById("modal-img");
const modalNivel = document.getElementById("modal-nivel");
const modalHoras = document.getElementById("modal-horas");
const modalPratica = document.getElementById("modal-pratica");
const modalDescricao = document.getElementById("modal-descricao");
const btnFecharModal = document.getElementById("btn-fechar-modal");

async function carregarCursos() {
    try {
        const r = await fetch("dados.json");
        if (!r.ok) {
            throw new Error(`Não foi possível carregar os dados (Erro ${r.status}).`);
        }

        todosOsCursos = await r.json();
        preencherBotoesCategorias(todosOsCursos);
        atualizarContadorFavoritos();
        aplicarFiltrosEOrdenacao();
    } catch (erro) {
        contadorResultadosEl.textContent = "";
        mensagemErroEl.textContent = "Não conseguimos carregar o catálogo de idiomas no momento. Tente recarregar a página.";
        mensagemErroEl.hidden = false;
        console.error(erro);
    }
}

function preencherBotoesCategorias(cursos) {
    const categoriasUnicas = [...new Set(cursos.map((curso) => curso.categoria))];

    categoriasUnicas.forEach((categoria) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-filtro";
        btn.textContent = categoria;
        btn.dataset.categoria = categoria;
        btn.setAttribute("aria-pressed", "false");
        botoesCategoriaEl.appendChild(btn);
    });

    botoesCategoriaEl.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".btn-filtro");
        if (!botao) return;

        categoriaSelecionada = botao.dataset.categoria;

        botoesCategoriaEl.querySelectorAll(".btn-filtro").forEach((b) => {
            b.classList.remove("ativo");
            b.setAttribute("aria-pressed", "false");
        });

        botao.classList.add("ativo");
        botao.setAttribute("aria-pressed", "true");
        aplicarFiltrosEOrdenacao();
    });
}

function aplicarFiltrosEOrdenacao() {
    const termoBusca = buscaInput.value.trim().toLowerCase();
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
            if (curso.audioNativo) acc.comAudio += 1;
            return acc;
        },
        { total: 0, horas: 0, comAudio: 0 }
    );

    const mediaHoras = estatisticas.total > 0
        ? (estatisticas.horas / estatisticas.total).toFixed(1)
        : "0";

    resumoTotalEl.textContent = estatisticas.total;
    resumoHorasTotalEl.textContent = estatisticas.horas;
    resumoHorasMediaEl.textContent = mediaHoras;
    resumoAudioEl.textContent = estatisticas.comAudio;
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

        const articleEl = clone.querySelector(".cartao-curso");
        articleEl.dataset.id = curso.id;
        articleEl.dataset.categoria = curso.categoria;
        articleEl.dataset.horas = curso.cargaHoraria;

        clone.querySelector(".badge-categoria").textContent = curso.categoria;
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

        clone.querySelector(".btn-detalhes").addEventListener("click", () => abrirModalCurso(curso));

        const btnFavorito = clone.querySelector(".btn-favorito");
        const ehFavorito = favoritos.includes(curso.id);
        btnFavorito.textContent = ehFavorito ? "★ Favoritado" : "☆ Favoritar";
        btnFavorito.setAttribute("aria-pressed", String(ehFavorito));
        if (ehFavorito) btnFavorito.classList.add("favoritado");

        btnFavorito.addEventListener("click", () => alternarFavorito(curso.id));

        listaCursosEl.appendChild(clone);
    });
}

function abrirModalCurso(curso) {
    modalTitulo.textContent = curso.titulo;
    modalImg.setAttribute("src", curso.imagem);
    modalImg.setAttribute("alt", curso.altImagem);
    modalNivel.textContent = `Nível: ${curso.nivel}`;
    modalHoras.textContent = `Carga horária: ${curso.cargaHoraria} horas`;
    modalPratica.textContent = `Foco: ${curso.pratica.foco} (${curso.pratica.modalidade})`;
    modalDescricao.textContent = curso.descricao;
    modalDetalhes.showModal();
}

btnFecharModal.addEventListener("click", () => modalDetalhes.close());
modalDetalhes.addEventListener("click", (e) => {
    if (e.target === modalDetalhes) modalDetalhes.close();
});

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
ordenacaoSelect.addEventListener("change", aplicarFiltrosEOrdenacao);
apenasFavoritosCheck.addEventListener("change", aplicarFiltrosEOrdenacao);

carregarCursos();