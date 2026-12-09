const formContato = document.getElementById("form-contato");
const statusFormulario = document.getElementById("status-formulario");

const camposValidacao = [
    {
        input: document.getElementById("nome"),
        erro: document.getElementById("erro-nome"),
        mensagem: "Digite seu nome completo com pelo menos 3 caracteres."
    },
    {
        input: document.getElementById("email"),
        erro: document.getElementById("erro-email"),
        mensagem: "Informe um e-mail válido (exemplo: nome@dominio.com)."
    },
    {
        input: document.getElementById("telefone"),
        erro: document.getElementById("erro-telefone"),
        mensagem: "Digite um telefone válido com DDD (exemplo: (34) 99999-9999)."
    },
    {
        input: document.getElementById("horas-semana"),
        erro: document.getElementById("erro-horas"),
        mensagem: "Informe uma meta entre 1 e 40 horas por semana."
    },
    {
        input: document.getElementById("mensagem"),
        erro: document.getElementById("erro-mensagem"),
        mensagem: "Escreva uma mensagem com no mínimo 10 caracteres."
    }
];

function validarCampo(item) {
    if (!item.input.checkValidity()) {
        item.input.setAttribute("aria-invalid", "true");
        item.erro.textContent = item.mensagem;
        return false;
    }

    item.input.setAttribute("aria-invalid", "false");
    item.erro.textContent = "";
    return true;
}

camposValidacao.forEach((item) => {
    item.input.addEventListener("blur", () => validarCampo(item));
    item.input.addEventListener("input", () => {
        if (item.input.getAttribute("aria-invalid") === "true") {
            validarCampo(item);
        }
    });
});

if (formContato) {
    formContato.addEventListener("submit", (e) => {
        e.preventDefault();

        const resultados = camposValidacao.map((item) => validarCampo(item));
        const formularioValido = resultados.every(Boolean);

        if (!formularioValido) {
            statusFormulario.className = "status-form status-erro";
            statusFormulario.textContent = "Por favor, corrija os campos destacados antes de enviar.";
            const primeiroInvalido = camposValidacao.find(
                (item) => item.input.getAttribute("aria-invalid") === "true"
            );
            if (primeiroInvalido) primeiroInvalido.input.focus();
            return;
        }

        statusFormulario.className = "status-form status-ok";
        statusFormulario.textContent = "Mensagem enviada com sucesso! Em breve responderemos no seu e-mail.";
        formContato.reset();
        camposValidacao.forEach((item) => item.input.removeAttribute("aria-invalid"));
    });
}