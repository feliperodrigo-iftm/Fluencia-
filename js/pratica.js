const perguntasQuiz = [
    {
        idiomaNome: "Inglês (EN)",
        lang: "en-US",
        frase: "Could you give me a hand with this?",
        opcoes: [
            "Você poderia me dar uma ajuda com isso?",
            "Onde fica o portão de embarque mais próximo?",
            "Eu gostaria de reservar uma mesa para dois."
        ],
        correta: 0
    },
    {
        idiomaNome: "Espanhol (ES)",
        lang: "es-ES",
        frase: "¡Qué buena onda!",
        opcoes: [
            "Que tempestade forte!",
            "Que legal / Que energia boa!",
            "Estou atrasado para a reunião."
        ],
        correta: 1
    },
    {
        idiomaNome: "Francês (FR)",
        lang: "fr-FR",
        frase: "Je voudrais un café, s'il vous plaît.",
        opcoes: [
            "Eu perdi minha bagagem no aeroporto.",
            "A que horas o museu fecha hoje?",
            "Eu gostaria de um café, por favor."
        ],
        correta: 2
    },
    {
        idiomaNome: "Italiano (IT)",
        lang: "it-IT",
        frase: "Quanto costa il biglietto per il centro?",
        opcoes: [
            "Quanto custa a passagem para o centro?",
            "Qual é o prato típico desta região?",
            "Você fala português ou inglês?"
        ],
        correta: 0
    }
];

let indicePergunta = 0;
let acertos = 0;
let recordeSalvo = Number(localStorage.getItem("fluencia_quiz_recorde")) || 0;

const progressoEl = document.getElementById("quiz-progresso");
const idiomaTagEl = document.getElementById("quiz-idioma-tag");
const fraseEl = document.getElementById("quiz-frase");
const opcoesEl = document.getElementById("quiz-opcoes");
const feedbackEl = document.getElementById("quiz-feedback");
const btnOuvir = document.getElementById("btn-ouvir");
const btnProxima = document.getElementById("btn-proxima");
const btnReiniciar = document.getElementById("btn-reiniciar");
const pontosEl = document.getElementById("quiz-pontos");
const recordeEl = document.getElementById("quiz-recorde");

recordeEl.textContent = recordeSalvo;

function carregarPergunta() {
    const atual = perguntasQuiz[indicePergunta];
    progressoEl.textContent = `Pergunta ${indicePergunta + 1} de ${perguntasQuiz.length}`;
    idiomaTagEl.textContent = atual.idiomaNome;
    fraseEl.textContent = `"${atual.frase}"`;
    feedbackEl.textContent = "";
    btnProxima.hidden = true;
    btnReiniciar.hidden = true;
    opcoesEl.replaceChildren();

    atual.opcoes.forEach((textoOpcao, indice) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-filtro";
        btn.textContent = textoOpcao;
        btn.addEventListener("click", () => verificarAlternativa(indice, btn));
        opcoesEl.appendChild(btn);
    });
}

function verificarAlternativa(indiceEscolhido, botaoClicado) {
    const atual = perguntasQuiz[indicePergunta];
    const botoes = opcoesEl.querySelectorAll("button");
    botoes.forEach((b) => (b.disabled = true));

    if (indiceEscolhido === atual.correta) {
        acertos += 1;
        pontosEl.textContent = acertos;
        botaoClicado.classList.add("ativo");
        feedbackEl.textContent = "Resposta correta! Excelente compreensão.";

        if (acertos > recordeSalvo) {
            recordeSalvo = acertos;
            recordeEl.textContent = recordeSalvo;
            localStorage.setItem("fluencia_quiz_recorde", String(recordeSalvo));
        }
    } else {
        feedbackEl.textContent = `Incorreto. A tradução correta é: "${atual.opcoes[atual.correta]}".`;
    }

    if (indicePergunta < perguntasQuiz.length - 1) {
        btnProxima.hidden = false;
    } else {
        feedbackEl.textContent += ` Quiz concluído! Você acertou ${acertos} de ${perguntasQuiz.length}.`;
        btnReiniciar.hidden = false;
    }
}

btnOuvir.addEventListener("click", () => {
    if (!("speechSynthesis" in window)) {
        feedbackEl.textContent = "Seu navegador não suporta síntese de voz nativa.";
        return;
    }

    window.speechSynthesis.cancel();
    const atual = perguntasQuiz[indicePergunta];
    const fala = new SpeechSynthesisUtterance(atual.frase);
    fala.lang = atual.lang;
    window.speechSynthesis.speak(fala);
});

btnProxima.addEventListener("click", () => {
    indicePergunta += 1;
    carregarPergunta();
});

btnReiniciar.addEventListener("click", () => {
    indicePergunta = 0;
    acertos = 0;
    pontosEl.textContent = "0";
    carregarPergunta();
});

carregarPergunta();