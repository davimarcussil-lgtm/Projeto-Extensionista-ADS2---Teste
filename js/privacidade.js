/* UniCarona CCI — página de privacidade: tema, exportar e apagar dados locais (direitos do titular, LGPD art. 18). */
(function () {
  "use strict";
  const ESTADO = "unicarona_v3", CONTAS = "unicarona_contas", SESSAO = "unicarona_sessao", CONSENT = "unicarona_consentimento";
  const json = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };

  // Tema igual ao do restante do site (aplicado já no <head> para evitar "piscada")
  const est = json(ESTADO);
  document.documentElement.dataset.tema = (est && est.tema) || "escuro";

  document.addEventListener("DOMContentLoaded", () => {
    const $ = (id) => document.getElementById(id);
    const sessao = window.UniSessao && window.UniSessao.obter();
    const status = (t) => { $("pvStatus").textContent = t; };
    if (sessao) $("pvVoltar").href = "index.html";

    $("pvExportar").onclick = () => {
      const contas = (json(CONTAS) || []).filter(c => sessao && c.email === sessao.email).map(c => { const o = { ...c }; delete o.senha; return o; });
      const dados = { geradoEm: new Date().toISOString(), conta: contas, aplicativo: json(ESTADO), consentimento: json(CONSENT) };
      const url = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: "meus-dados-unicarona.json" });
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      status(sessao ? "Arquivo gerado com os dados da sua conta e do uso do site neste navegador." : "Arquivo gerado. Entre na conta para incluir também os dados do cadastro.");
    };

    $("pvExcluirConta").onclick = () => {
      if (!sessao) return status("Entre na sua conta para poder excluí-la.");
      if (!confirm("Excluir sua conta? Você precisará se cadastrar novamente para voltar.")) return;
      localStorage.setItem(CONTAS, JSON.stringify((json(CONTAS) || []).filter(c => c.email !== sessao.email)));
      window.UniSessao.sair();
    };

    $("pvApagarTudo").onclick = () => {
      if (!confirm("Apagar TODOS os dados do UniCarona neste navegador? Isso inclui todas as contas, caronas, mensagens e preferências.")) return;
      [ESTADO, CONTAS, SESSAO, CONSENT].forEach(k => { localStorage.removeItem(k); try { sessionStorage.removeItem(k); } catch (e) {} });
      location.href = "bemvindo.html";
    };
  });
})();
