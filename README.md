# Fluência+ — Plataforma de Aprendizagem de Idiomas

**Site publicado no GitHub Pages:** [https://feliperodrigo-iftm.github.io/Fluencia-/](https://feliperodrigo-iftm.github.io/Fluencia-/)

---

## Sobre o Projeto

O **Fluência+** é um portal educacional responsivo desenvolvido ao longo das Atividades 1 a 4, integrando HTML5 semântico, otimização para SEO, consumo assíncrono de dados em JSON e interatividade com JavaScript puro.

### Páginas do Site
1. **Início (`index.html`):** Artigos sobre métodos de aprendizagem (Imersão, Repetição Espaçada e Conversação), guia de níveis de proficiência (CEFR) e formulário de contato com validação acessível.
2. **Catálogo de Idiomas (`idiomas.html`):** Carregamento dinâmico via `fetch` + `async/await` a partir de `dados.json`, filtros combinados por texto e botões (`dataset`), estatísticas calculadas com `reduce`, persistência de favoritos no `localStorage` e janela modal `<dialog>` com detalhes de cada trilha.
3. **Prática e Quiz (`pratica.html`):** Quiz interativo de expressões em idiomas estrangeiros integrado à síntese de voz nativa do navegador.

---

## Funcionalidade Extra Implementada

Na página **Prática e Quiz (`pratica.html`)**, foi desenvolvido um **Treinador de Pronúncia e Quiz Interativo** utilizando a **Web Speech API (`window.speechSynthesis`)** nativa do navegador:
* O usuário pode ouvir a pronúncia da frase em Inglês (`en-US`), Espanhol (`es-ES`), Francês (`fr-FR`) e Italiano (`it-IT`) antes de escolher a tradução.
* O sistema valida cada resposta em tempo real com feedback acessível (`aria-live="polite"`) e salva o recorde de acertos no `localStorage`.

---

## Evidências de Validação e Auditoria (Lighthouse >= 90)

### 1. Telas do Projeto (Desktop, Mobile, Tema Escuro e Modal)
![Página Inicial](imagens/print-index.png)
![Catálogo e Modal](imagens/print-catalogo.png)
![Tema Escuro e Quiz](imagens/print-pratica.png)

### 2. Validação W3C e Schema.org
![Validação W3C](imagens/print-w3c.png)
![Validação Schema.org](imagens/print-schema.png)

### 3. Auditoria Google Lighthouse (>= 90 nas 4 categorias)
![Lighthouse](imagens/print-lighthouse.png)