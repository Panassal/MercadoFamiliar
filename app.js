const API_BASE_URL = "http://localhost:8080/api/frete";

const PRODUTOS = [
  {
    id: 1,
    nome: "Queijo Colonial Artesanal (500g)",
    produtor: "Sítio Santa Clara • Morro Reuter/RS",
    preco: 28.90,
    pesoKg: 0.5,
    refrigerado: true
  },
  {
    id: 2,
    nome: "Mel Silvestre Puro (600g)",
    produtor: "Apiário Serra Verde • Dois Irmãos/RS",
    preco: 32.00,
    pesoKg: 0.6,
    refrigerado: false
  },
  {
    id: 3,
    nome: "Cesta Orgânica da Estação (3kg)",
    produtor: "Horta Comunitária Vale • Estância Velha/RS",
    preco: 39.50,
    pesoKg: 3.0,
    refrigerado: false
  },
  {
    id: 4,
    nome: "Salame Tipo Italiano Defumado (400g)",
    produtor: "Embutidos Família Rossi • Ivoti/RS",
    preco: 34.00,
    pesoKg: 0.4,
    refrigerado: true
  },
  {
    id: 5,
    nome: "Geleia Artesanal de Morango (280g)",
    produtor: "Doces da Colônia • Nova Petrópolis/RS",
    preco: 18.50,
    pesoKg: 0.35,
    refrigerado: false
  },
  {
    id: 6,
    nome: "Pão de Milho Caseiro no Forno a Lenha",
    produtor: "Padaria Rural Tradição • Presidente Lucena/RS",
    preco: 14.00,
    pesoKg: 0.7,
    refrigerado: false
  }
];

let carrinho = [];
let opcoesFrete = [];
let freteSelecionado = null;
let backendOnline = false;

const formatarMoeda = (valor) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Verifica se o backend Spring Boot está rodando na porta 8080
async function verificarStatusBackend() {
  const pill = document.getElementById("api-status");
  const text = document.getElementById("api-status-text");
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const resp = await fetch(`${API_BASE_URL}/cotar?cepDestino=90010150&pesoTotal=1.0&requerRefrigeracao=false`, {
      signal: controller.signal
    });
    clearTimeout(timer);
    if (resp.ok) {
      backendOnline = true;
      pill.className = "status-pill online";
      text.textContent = "Backend Spring Boot Online (8080)";
      return;
    }
  } catch (_) {
    // Fallback silencioso para demonstração offline
  }
  backendOnline = false;
  pill.className = "status-pill offline";
  text.textContent = "Modo Demonstração Offline";
}

function renderizarVitrine() {
  const container = document.getElementById("product-list");
  container.innerHTML = PRODUTOS.map(
    (p) => `
    <article class="product-card">
      <div>
        <span class="product-tag ${p.refrigerado ? "cold" : ""}">
          ${p.refrigerado ? "&#10052; Requer Refrigeração" : "Produto Colonial"}
        </span>
        <h3>${p.nome}</h3>
        <p class="product-origin">${p.produtor}</p>
      </div>
      <div class="product-footer">
        <span class="price">${formatarMoeda(p.preco)}</span>
        <button type="button" class="btn-primary" onclick="adicionarAoCarrinho(${p.id})">
          + Adicionar
        </button>
      </div>
    </article>
  `
  ).join("");
}

function adicionarAoCarrinho(id) {
  const produto = PRODUTOS.find((p) => p.id === id);
  const existente = carrinho.find((item) => item.id === id);
  if (existente) {
    existente.qtd += 1;
  } else {
    carrinho.push({ ...produto, qtd: 1 });
  }
  limparCotacaoAtual();
  atualizarCarrinho();
}

function alterarQuantidade(id, delta) {
  const index = carrinho.findIndex((item) => item.id === id);
  if (index === -1) return;
  carrinho[index].qtd += delta;
  if (carrinho[index].qtd <= 0) {
    carrinho.splice(index, 1);
  }
  limparCotacaoAtual();
  atualizarCarrinho();
}

function limparCotacaoAtual() {
  opcoesFrete = [];
  freteSelecionado = null;
  document.getElementById("shipping-options").innerHTML = "";
}

function calcularTotaisCarrinho() {
  const subtotal = carrinho.reduce((acc, item) => acc + item.preco * item.qtd, 0);
  const pesoTotal = carrinho.reduce((acc, item) => acc + item.pesoKg * item.qtd, 0);
  const requerRefrigeracao = carrinho.some((item) => item.refrigerado);
  const totalItens = carrinho.reduce((acc, item) => acc + item.qtd, 0);
  return { subtotal, pesoTotal, requerRefrigeracao, totalItens };
}

function atualizarCarrinho() {
  const { subtotal, pesoTotal, totalItens } = calcularTotaisCarrinho();
  document.getElementById("cart-count").textContent =
    `${totalItens} ${totalItens === 1 ? "item" : "itens"}`;
  document.getElementById("subtotal-value").textContent = formatarMoeda(subtotal);
  document.getElementById("total-weight").textContent =
    `${pesoTotal.toFixed(2).replace(".", ",")} kg`;

  const cartContainer = document.getElementById("cart-items");
  if (carrinho.length === 0) {
    cartContainer.innerHTML =
      '<p class="empty-msg">Seu carrinho está vazio. Adicione produtos da vitrine.</p>';
  } else {
    cartContainer.innerHTML = carrinho
      .map(
        (item) => `
      <div class="cart-item">
        <div>
          <strong>${item.nome}</strong><br />
          <small>${formatarMoeda(item.preco)} un.</small>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" onclick="alterarQuantidade(${item.id}, -1)">-</button>
          <span>${item.qtd}</span>
          <button type="button" class="qty-btn" onclick="alterarQuantidade(${item.id}, 1)">+</button>
        </div>
      </div>
    `
      )
      .join("");
  }

  atualizarTotalGeral();
}

function atualizarTotalGeral() {
  const { subtotal } = calcularTotaisCarrinho();
  const valorFrete = freteSelecionado ? freteSelecionado.valor : 0;
  const totalGeral = subtotal + valorFrete;
  document.getElementById("grand-total").textContent = formatarMoeda(totalGeral);
  document.getElementById("btn-checkout").disabled =
    carrinho.length === 0 || !freteSelecionado;
}

async function cotarFrete() {
  if (carrinho.length === 0) {
    document.getElementById("cep-feedback").textContent =
      "Adicione pelo menos um produto antes de calcular o frete.";
    return;
  }

  const cepLimpo = document.getElementById("cep-input").value.replace(/\D/g, "");
  if (cepLimpo.length !== 8) {
    document.getElementById("cep-feedback").textContent =
      "Digite um CEP válido com 8 dígitos (ex: 90010-150).";
    return;
  }

  const { pesoTotal, requerRefrigeracao } = calcularTotaisCarrinho();
  const feedback = document.getElementById("cep-feedback");
  feedback.textContent = "Consultando opções de entrega regional...";

  let payloadResposta = null;

  try {
    const url = `${API_BASE_URL}/cotar?cepDestino=${cepLimpo}&pesoTotal=${pesoTotal.toFixed(2)}&requerRefrigeracao=${requerRefrigeracao}`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error("API indisponível");
    payloadResposta = await resp.json();
    backendOnline = true;
  } catch (_) {
    // Fallback automático (resiliência offline)
    const distanciaEstimadaKm = (parseInt(cepLimpo.slice(0, 3), 10) % 45) + 8;
    const adicionalPeso = pesoTotal * 1.8;
    const adicionalFrio = requerRefrigeracao ? 6.5 : 0;

    payloadResposta = {
      origemDados: "FALLBACK_OFFLINE_SIMULADO",
      cepDestino: cepLimpo,
      distanciaKm: distanciaEstimadaKm,
      requerRefrigeracao,
      opcoes: [
        {
          modalidade: "RETIRADA_LOCAL",
          descricao: "Retirada Direta na Feira / Produtor",
          prazoEstimado: "Hoje (14h às 18h)",
          valor: 0.0
        },
        {
          modalidade: "ENTREGA_PROPRIA_LOJA",
          descricao: requerRefrigeracao
            ? "Frota Própria Refrigerada do Produtor"
            : "Entrega Própria da Cooperativa",
          prazoEstimado: "Até 24 horas",
          valor: Number((9.9 + adicionalPeso + adicionalFrio).toFixed(2))
        },
        {
          modalidade: "FRETEIRO_PARCEIRO",
          descricao: `Freteiro Autônomo Regional (~${distanciaEstimadaKm} km)`,
          prazoEstimado: "1 a 2 dias úteis",
          valor: Number((12.5 + distanciaEstimadaKm * 0.35 + adicionalPeso + adicionalFrio).toFixed(2))
        }
      ]
    };
  }

  document.getElementById("json-viewer").textContent = JSON.stringify(
    payloadResposta,
    null,
    2
  );

  opcoesFrete = payloadResposta.opcoes || [];
  freteSelecionado = opcoesFrete[0] || null;
  feedback.textContent = `Cotações disponíveis para o CEP ${cepLimpo.replace(/(\d{5})(\d{3})/, "$1-$2")}:`;
  renderizarOpcoesFrete();
  atualizarTotalGeral();
}

function renderizarOpcoesFrete() {
  const container = document.getElementById("shipping-options");
  container.innerHTML = opcoesFrete
    .map(
      (op, idx) => `
    <div
      class="shipping-option ${freteSelecionado && freteSelecionado.modalidade === op.modalidade ? "selected" : ""}"
      onclick="selecionarFrete(${idx})"
    >
      <div class="shipping-info">
        <strong>${op.descricao}</strong>
        <span>${op.modalidade} • ${op.prazoEstimado}</span>
      </div>
      <strong>${op.valor === 0 ? "Grátis" : formatarMoeda(op.valor)}</strong>
    </div>
  `
    )
    .join("");
}

function selecionarFrete(index) {
  freteSelecionado = opcoesFrete[index];
  renderizarOpcoesFrete();
  atualizarTotalGeral();
}

function abrirModalPix() {
  const { subtotal } = calcularTotaisCarrinho();
  const total = subtotal + (freteSelecionado ? freteSelecionado.valor : 0);

  document.getElementById("pix-total-display").textContent = formatarMoeda(total);
  document.getElementById("pix-code-input").value =
    `00020126580014BR.GOV.BCB.PIX0136mercadofamiliar-rs@pix.com.br520400005303986540${total.toFixed(2)}5802BR5920MERCADO FAMILIAR RS6012PORTO ALEGRE62070503***6304A1B2`;

  document.getElementById("copy-feedback").textContent = "";
  document.getElementById("pix-step-payment").classList.remove("hidden");
  document.getElementById("pix-step-receipt").classList.add("hidden");
  document.getElementById("pix-modal").classList.remove("hidden");
}

function confirmarPagamentoPix() {
  const { subtotal, totalItens } = calcularTotaisCarrinho();
  const total = subtotal + freteSelecionado.valor;
  const protocolo = `MF-${Math.floor(100000 + Math.random() * 900000)}`;

  document.getElementById("receipt-details").innerHTML = `
    <p><strong>Protocolo:</strong> ${protocolo}</p>
    <p><strong>Itens:</strong> ${totalItens} produto(s) coloniais</p>
    <p><strong>Entrega:</strong> ${freteSelecionado.descricao}</p>
    <p><strong>Valor Pago (Pix):</strong> ${formatarMoeda(total)}</p>
  `;

  document.getElementById("pix-step-payment").classList.add("hidden");
  document.getElementById("pix-step-receipt").classList.remove("hidden");
}

// Eventos iniciais
document.getElementById("cep-input").addEventListener("input", (e) => {
  let v = e.target.value.replace(/\D/g, "").slice(0, 8);
  if (v.length > 5) v = `${v.slice(0, 5)}-${v.slice(5)}`;
  e.target.value = v;
});

document.getElementById("btn-cotar").addEventListener("click", cotarFrete);
document.getElementById("btn-checkout").addEventListener("click", abrirModalPix);
document.getElementById("btn-close-modal").addEventListener("click", () => {
  document.getElementById("pix-modal").classList.add("hidden");
});

document.getElementById("btn-copy-pix").addEventListener("click", () => {
  const input = document.getElementById("pix-code-input");
  navigator.clipboard.writeText(input.value);
  document.getElementById("copy-feedback").textContent =
    "Chave Pix Copia e Cola transferida para a área de transferência!";
});

document.getElementById("btn-confirm-pix").addEventListener("click", confirmarPagamentoPix);
document.getElementById("btn-new-order").addEventListener("click", () => {
  carrinho = [];
  limparCotacaoAtual();
  atualizarCarrinho();
  document.getElementById("pix-modal").classList.add("hidden");
});

// Inicialização
renderizarVitrine();
atualizarCarrinho();
verificarStatusBackend();