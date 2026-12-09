/* UniCarona CCI — guarda de sessão.
   Carregado no <head> das páginas internas (início, mensagens, perfil):
   sem login, redireciona para a tela de boas-vindas. Não altera nenhum componente. */
(function () {
  "use strict";
  const SESSAO = "unicarona_sessao", CONTAS = "unicarona_contas", PAGINA_ENTRADA = "bemvindo.html";

  const ler = (armazem) => { try { return JSON.parse(armazem.getItem(SESSAO)); } catch (e) { return null; } };
  function obter() {
    let s = null;
    try { s = ler(localStorage) || ler(sessionStorage); } catch (e) {}
    if (s && s.email && /^[a-z]+(\.[a-z]+)*\d{7}@faculdadecci\.com\.br$/.test(s.email)) return s;
    // Sessão antiga com e-mail fora do padrão: encerra
    if (s) {
      try { localStorage.removeItem(SESSAO); } catch (e) {}
      try { sessionStorage.removeItem(SESSAO); } catch (e) {}
    }
    return null;
  }
  function sair() {
    try { localStorage.removeItem(SESSAO); } catch (e) {}
    try { sessionStorage.removeItem(SESSAO); } catch (e) {}
    location.href = PAGINA_ENTRADA;
  }
  window.UniSessao = { obter, sair };

  // Páginas públicas (ex.: privacidade) carregam com data-publico e não exigem login
  const self = document.currentScript;
  if (self && self.hasAttribute("data-publico")) return;

  const sessao = obter();
  if (!sessao) { location.replace(PAGINA_ENTRADA); return; }

  // Primeiro acesso após o login: o perfil do site ainda é o padrão, então usa os dados do cadastro
  document.addEventListener("DOMContentLoaded", () => {
    try {
      // Renova as caronas de exemplo (ids 1 a 4) cuja data já passou, para não ficarem "Encerradas" e bloqueadas
      if (typeof estado !== "undefined") {
        const dias = { 1: 1, 2: 1, 3: 2, 4: 3 };
        let mudou = false;
        estado.posts.forEach(p => {
          if (!p.minha && dias[p.id] && encerrada(p)) { p.data = dataOffset(dias[p.id]); p.criado = Date.now() - 3600000; mudou = true; }
        });
        if (mudou) salvar();
      }
      if (typeof estado === "undefined" || estado.perfil.nome !== "Você") return;
      const conta = (JSON.parse(localStorage.getItem(CONTAS)) || []).find(c => c.email === sessao.email);
      if (!conta) return;
      estado.perfil.nome = conta.nome;
      estado.perfil.curso = `${conta.tipo === "professor" ? "Professor(a)" : "Aluno(a)"} • ${conta.curso}`;
      salvar();
    } catch (e) {}
  });
})();
