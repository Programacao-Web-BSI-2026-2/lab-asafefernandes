// storage.js — (Desafio opcional) cache local para modo offline.

const CHAVE = "lista-compras:itens";

export function carregarItens() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) ?? [];
  } catch {
    return [];
  }
}

export function salvarItens(itens) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(itens));
  } catch {
    // cache é opcional: falhas (cota cheia, modo privado) são ignoradas
  }
}
