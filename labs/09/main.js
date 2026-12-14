// main.js — Orquestração, eventos e DOM.
import { ItemCompra, ControleOrcamento } from "./models.js";
import { ComprasApi } from "./api.js";
import { carregarItens, salvarItens } from "./storage.js"; // desafio opcional

const api = new ComprasApi();
const orcamento = new ControleOrcamento(100);

// Estado local (sempre substituído, nunca mutado)
let itens = [];

// --- Referências do DOM ---
const inputNome = document.querySelector("#nome");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");
const inputCategoria = document.querySelector("#categoria");
const btnAdicionar = document.querySelector("#btn-adicionar");
const btnDesfazer = document.querySelector("#btn-desfazer");
const btnLimpar = document.querySelector("#btn-limpar");
const mensagemEl = document.querySelector("#mensagem");
const listaEl = document.querySelector("#lista");
const qtdItensEl = document.querySelector("#qtd-itens");
const totalEl = document.querySelector("#total");
const saldoEl = document.querySelector("#saldo");
const descontoEl = document.querySelector("#desconto");
const statusEl = document.querySelector("#status-orcamento");

const formatarMoeda = (valor) => `R$ ${valor.toFixed(2)}`;
const mostrarMensagem = (texto) => {
  mensagemEl.textContent = texto;
};

// --- Renderização segura (sem innerHTML) ---
function atualizarTela() {
  listaEl.textContent = "";

  for (const item of itens) {
    const li = document.createElement("li");
    li.textContent = item.formatarTexto();
    listaEl.appendChild(li);
  }

  const { quantidadeItens, total, saldo, estourado, valorComDesconto } =
    orcamento.calcularResumo(itens);

  qtdItensEl.textContent = quantidadeItens;
  totalEl.textContent = formatarMoeda(total);
  saldoEl.textContent = formatarMoeda(saldo);
  descontoEl.textContent =
    valorComDesconto !== null ? `Com 10% de desconto: ${formatarMoeda(valorComDesconto)}` : "";

  statusEl.textContent = estourado ? "Orçamento estourado!" : "Dentro do orçamento";
  statusEl.classList.toggle("alerta", estourado);
}

// --- Carregamento inicial ---
async function carregarLista() {
  mostrarMensagem("Carregando lista...");

  try {
    const dados = await api.listar(5);
    itens = dados.map((dado) => new ItemCompra(dado)); // hidratação
    salvarItens(itens.map((item) => item.toJSON())); // cache (desafio)
    mostrarMensagem(itens.length === 0 ? "Nenhum item na lista." : "");
  } catch (erro) {
    const salvos = carregarItens(); // fallback offline (desafio)
    if (salvos.length > 0) {
      itens = salvos.map((dado) => new ItemCompra(dado));
      mostrarMensagem("Modo offline: exibindo dados salvos localmente.");
    } else {
      mostrarMensagem(erro.message);
    }
  } finally {
    atualizarTela();
  }
}

// --- Cadastro assíncrono ---
async function adicionarItem() {
  const nome = inputNome.value.trim();
  const preco = Number(inputPreco.value.replace(",", "."));
  const quantidade = Number.parseInt(inputQuantidade.value, 10);
  const categoriaValor = inputCategoria.value.trim();

  // Guard clauses
  if (!nome) {
    mostrarMensagem("Informe o nome do item.");
    inputNome.focus();
    return;
  }
  if (Number.isNaN(preco) || preco <= 0) {
    mostrarMensagem("Informe um preço maior que zero.");
    inputPreco.focus();
    return;
  }
  if (Number.isNaN(quantidade) || quantidade < 1) {
    mostrarMensagem("A quantidade deve ser pelo menos 1.");
    inputQuantidade.focus();
    return;
  }

  const payload = {
    nome,
    preco,
    quantidade,
    detalhes: categoriaValor ? { categoria: categoriaValor } : null,
  };

  mostrarMensagem("Salvando item...");
  btnAdicionar.disabled = true;

  try {
    const itemCriado = await api.criar(payload);
    // O spread do payload garante os dados digitados caso a API não devolva algum campo.
    itens = [...itens, new ItemCompra({ ...payload, ...itemCriado })];
    salvarItens(itens.map((item) => item.toJSON())); // cache (desafio)

    inputNome.value = "";
    inputPreco.value = "";
    inputQuantidade.value = "";
    inputCategoria.value = "";
    inputNome.focus();

    mostrarMensagem("Item adicionado.");
    atualizarTela();
  } catch (erro) {
    mostrarMensagem(erro.message);
  } finally {
    btnAdicionar.disabled = false;
  }
}

// --- Remoções imutáveis ---
function desfazer() {
  itens = itens.slice(0, -1);
  salvarItens(itens.map((item) => item.toJSON()));
  atualizarTela();
}

function limpar() {
  itens = [];
  salvarItens([]);
  mostrarMensagem("Nenhum item na lista.");
  atualizarTela();
}

function eventListeners() {
  btnAdicionar.addEventListener("click", adicionarItem);
  btnDesfazer.addEventListener("click", desfazer);
  btnLimpar.addEventListener("click", limpar);
}

eventListeners();
atualizarTela();
carregarLista();
