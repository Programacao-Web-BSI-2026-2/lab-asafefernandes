// api.js — Camada de comunicação HTTP. Não manipula o DOM.

export class ComprasApi {
  // Troque por "http://localhost:3000/itens" se estiver usando json-server.
  constructor(baseUrl = "https://jsonplaceholder.typicode.com/posts") {
    this.baseUrl = baseUrl;
  }

  async listar(limite = Infinity) {
    const response = await fetch(this.baseUrl);

    if (!response.ok) {
      throw new Error(`Erro ao carregar itens (HTTP ${response.status})`);
    }

    const dados = await response.json();
    return dados.slice(0, limite); // JSONPlaceholder: main.js passa 5
  }

  async criar(novoItem) {
    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoItem),
    });

    if (!response.ok) {
      throw new Error(`Erro ao salvar item (HTTP ${response.status})`);
    }

    return await response.json();
  }
}
