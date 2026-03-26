import { herois } from "./herois.js";

const input = document.querySelector(".guess-input");
const section = document.querySelector("#sugestion-section");
const cardsContainer = document.querySelector(".attribute-cards");
const correctHero = document.getElementById("correct-hero");
const correctHeroMsg = document.getElementById("correct-msg");

// Array para guardar os IDs dos heróis que já foram tentados
let tentativasFeitas = [];

// 1. Seleção do herói secreto (Alvo)
const heroiDoDia =
  herois[
    ((new Date().getFullYear() +
      new Date().getMonth() +
      1 +
      new Date().getDate()) %
      36) +
      1
  ];

// 2. Lógica de Sugestões (Input dinâmico)
input.addEventListener("input", () => {
  section.innerHTML = "";
  const valor = input.value.toLowerCase();

  if (valor === "") return;

  // Filtra heróis que começam com o texto digitado
  const heroisFiltrados = herois.filter((h) =>
    h.nome.toLowerCase().startsWith(valor),
  );

  // Filtra apenas os que AINDA NÃO foram tentados
  const sugestoesDisponiveis = heroisFiltrados.filter(
    (h) => !tentativasFeitas.includes(h.id),
  );

  // Verifica se deve mostrar o aviso de "Não há sugestão"
  if (heroisFiltrados.length > 0 && sugestoesDisponiveis.length === 0) {
    const div = document.createElement("div");
    // Adicionamos a classe 'suggestion-none' para o estilo CSS que criamos
    div.classList.add("hero-sugestion", "suggestion-none");
    div.textContent = "NÃO HÁ SUGESTÃO DE HERÓI";
    section.appendChild(div);
  } else {
    // Exibe as sugestões válidas
    sugestoesDisponiveis.forEach((sugestao) => {
      const div = document.createElement("div");
      div.classList.add("hero-sugestion");
      div.textContent = sugestao.nome.toUpperCase();

      div.addEventListener("click", () => {
        processarPalpite(sugestao);
      });

      section.appendChild(div);
    });
  }
});

// 3. Lógica do Teclado (Enter)
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const valor = input.value.trim().toLowerCase();
    const heroiEncontrado = herois.find((h) => h.nome.toLowerCase() === valor);

    if (heroiEncontrado) {
      processarPalpite(heroiEncontrado);
    } else {
      input.value = ""; // Limpa se o nome não existir
    }
  }
});

// 4. Função que valida e limpa o campo
function processarPalpite(heroi) {
  // Impede duplicados caso o utilizador tente forçar pelo Enter
  if (tentativasFeitas.includes(heroi.id)) {
    input.value = "";
    section.innerHTML = "";
    return;
  }

  // Regista a tentativa e gera os cards
  tentativasFeitas.push(heroi.id);
  gerarLinhaDeCards(heroi);

  // Limpa o input e as sugestões, voltando o foco para o campo
  input.value = "";
  section.innerHTML = "";
  input.focus();
}

// 5. Função de Comparação Numérica (Setas)
function getSetaHTML(valorPalpite, valorAlvo) {
  if (valorPalpite === null || valorAlvo === null) return "";

  if (valorPalpite < valorAlvo) {
    return '<i class="fas fa-arrow-up" style="color: #00aeff; margin-left: 5px;"></i>';
  } else if (valorPalpite > valorAlvo) {
    return '<i class="fas fa-arrow-down" style="color: #ff4d4d; margin-left: 5px;"></i>';
  }
  return ""; // Valores iguais, sem seta
}

// 6. Criar a linha de cards no histórico
function gerarLinhaDeCards(palpite) {
  const row = document.createElement("div");
  row.classList.add("attempt-row"); // Certifica-te que tens o CSS para esta classe (grid de 7 colunas)

  const comparar = (attr) =>
    palpite[attr] === heroiDoDia[attr] ? "correct" : "incorrect";

  row.innerHTML = `
    <div class="attr-card ${comparar("nome")}">
        <span class="attr-title">Personagem</span>
        <div class="attr-icon hero-portrait">
            <img src="../images/herosImages/${palpite.nome.replace(/[\s:]/g, "").toLowerCase()}.png" alt="${palpite.nome}">
        </div>
        <span class="attr-value">${palpite.nome}</span>
    </div>

    <div class="attr-card ${comparar("role")}">
        <span class="attr-title">Role</span>
        <div class="attr-icon"><i class="fas ${getRoleIcon(palpite.role)}"></i></div>
        <span class="attr-value">${palpite.role}</span>
    </div>

    <div class="attr-card ${comparar("genero")}">
        <span class="attr-title">Gênero</span>
        <div class="attr-icon"><i class="fas ${palpite.genero === "Feminino" ? "fa-venus" : "fa-mars"}"></i></div>
        <span class="attr-value">${palpite.genero}</span>
    </div>

    <div class="attr-card ${comparar("origem")}">
        <span class="attr-title">Origem</span>
        <div class="attr-icon">
        ${getCountryFlagIcon(palpite.origem)}
        </div>
        <span class="attr-value" style="font-size: 0.8rem;">${palpite.origem}</span>
    </div>

    <div class="attr-card ${comparar("especie")}">
        <span class="attr-title">Espécie</span>
        <div class="attr-icon"><i class="fas ${palpite.especie === "Ômnico" ? "fa-robot" : "fa-user"}"></i></div>
        <span class="attr-value">${palpite.especie}</span>
    </div>

    <div class="attr-card ${comparar("ano_lancamento")}">
        <span class="attr-title">Lançamento</span>
        <div class="attr-icon"><i class="fas fa-calendar-alt"></i></div>
        <span class="attr-value">
            ${palpite.ano_lancamento}
            ${getSetaHTML(palpite.ano_lancamento, heroiDoDia.ano_lancamento)}
        </span>
    </div>

    <div class="attr-card ${comparar("idade")}">
        <span class="attr-title">Idade</span>
        <div class="attr-icon"><i class="fas fa-cake-candles"></i></div>
        <span class="attr-value">
            ${palpite.idade || "??"}
            ${getSetaHTML(palpite.idade, heroiDoDia.idade)}
        </span>
    </div>
  `;

  // Adiciona a tentativa mais recente no topo
  cardsContainer.prepend(row);

  // Verificação de vitória
  if (palpite.id === heroiDoDia.id) {

    setTimeout(() => {
    correctHero.innerHTML = `<span>🥳Correto era ${heroiDoDia.nome}🥳</span>`;
    correctHeroMsg.style.display = "block"

    correctHero.classList.add("fade-in-smooth")
    correctHero.classList.add("fade-in-smooth")
    chuvaDeConfete()
  }, 2500)
    

    input.disabled = true;

    
  }
}

// Auxiliar para ícones de Role
function getRoleIcon(role) {
  if (role === "Tank") return "fa-shield-alt";
  if (role === "Support") return "fa-plus-square";
  return "fa-crosshairs"; // Damage
}

function getCountryFlagIcon(country) {
  // Mapeamento de Nome para Código ISO (Flag Icons)
  const flags = {
    Brasil: "br",
    "Coreia do Sul": "kr",
    Nigéria: "ng",
    Austrália: "au",
    "Austrália (Junkertown)": "au",
    Alemanha: "de",
    "Estados Unidos": "us",
    Japão: "jp",
    França: "fr",
    "Reino Unido": "gb",
    Rússia: "ru",
    China: "cn",
    México: "mx",
    Canadá: "ca",
    Suíça: "ch",
    "Países Baixos": "nl",
    Tailândia: "th",
    Peru: "pe",
    Haiti: "ht",
    Egito: "eg",
    Suécia: "se",
    Irlanda: "ie",
    Nepal: "np",
    Samoa: "ws",
    Índia: "in",
  };

  const code = flags[country];

  if (code) {
    return `<span class="fi fi-${code}"></span>`;
  }

  // CASOS ESPECIAIS (Usando Font Awesome)
  if (country === "Numbani") return '<i class="fas fa-city"></i>';
  if (country === "Lua (Horizonte)") return '<i class="fas fa-moon"></i>';
  if (country === "Marte") return '<i class="fas fa-satellite"></i>';
  if (country === "Desconhecido")
    return '<i class="fas fa-question-circle"></i>';

  return '<i class="fas fa-map-marker-alt"></i>';
}

function chuvaDeConfete() {
  var end = Date.now() + 5 * 1000; // 3 segundos de chuva

  (function frame() {
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 360,
      origin: { x: 0.2, y: 0 }, // Sai da esquerda
      colors: ["#f99e1a", "#00aeff"],
    });
    confetti({
      particleCount: 5,
      angle: 60,
      spread: 360,
      origin: { x: 0.8, y: 0 }, // Sai da direita
      colors: ["#f99e1a", "#00aeff"],
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
}
