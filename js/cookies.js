/* UniCarona CCI — aviso de privacidade (LGPD) e cookies.
   A escolha do usuário fica no localStorage (chave "unicarona_consentimento").
   API para uso futuro: UniConsent.permitido("estatisticas") e o evento "consentimentoAtualizado". */
(function () {
  "use strict";
  const CHAVE = "unicarona_consentimento";
  const VERSAO = 1; // aumente ao mudar as categorias/política: o aviso volta a ser exibido
  let memoria = null; // plano B se o navegador bloquear o localStorage
  let foco = null;

  const $q = (id) => document.getElementById(id);

  // ---------- Persistência ----------
  function ler() {
    try {
      const d = JSON.parse(localStorage.getItem(CHAVE));
      if (d && d.versao === VERSAO && d.escolhas) return d;
    } catch (e) {}
    return memoria;
  }
  function gravar(estatisticas) {
    const d = { versao: VERSAO, ts: Date.now(), escolhas: { essenciais: true, estatisticas: !!estatisticas } };
    memoria = d;
    try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("consentimentoAtualizado", { detail: d.escolhas }));
    return d;
  }
  window.UniConsent = {
    obter: ler,
    permitido: (cat) => cat === "essenciais" || !!(ler() && ler().escolhas[cat]),
    abrirPreferencias: () => abrirModal()
  };

  // ---------- Interface ----------
  function montar() {
    document.body.insertAdjacentHTML("beforeend", `
      <div class="lgpd-banner oculto" id="lgpdBanner" role="region" aria-label="Aviso de privacidade e cookies">
        <div class="lgpd-texto">
          <strong>Sua privacidade no UniCarona</strong>
          <p>Guardamos dados no seu navegador para manter você conectado, salvar suas caronas e lembrar o tema. Não usamos cookies de publicidade. Você escolhe se aceita os opcionais e pode mudar de ideia quando quiser. <a href="privacidade.html">Política de privacidade</a></p>
        </div>
        <div class="lgpd-acoes">
          <button type="button" class="pill" data-lgpd="aceitar">Aceitar todos</button>
          <button type="button" class="pill" data-lgpd="recusar">Recusar opcionais</button>
          <button type="button" class="pill pill-sec" data-lgpd="personalizar">Personalizar</button>
        </div>
      </div>
      <div class="modal-fundo lgpd-fundo oculto" id="lgpdModal">
        <div class="lgpd-modal" role="dialog" aria-modal="true" aria-labelledby="lgpdTitulo">
          <h2 id="lgpdTitulo">Preferências de privacidade</h2>
          <p class="lgpd-intro">Escolha o que o UniCarona pode guardar no seu navegador. Você pode alterar isso quando quiser.</p>
          <div class="lgpd-opcao">
            <div><strong>Essenciais</strong><p>Sessão de login, conta, caronas, mensagens, tema, perfil e esta escolha. Sem isso o site não funciona.</p></div>
            <span class="lgpd-fixo">Sempre ativos</span>
          </div>
          <div class="lgpd-opcao">
            <div><strong id="lgpdEstatTit">Estatísticas e melhorias</strong><p id="lgpdEstatDesc">Medir o uso do site de forma agregada para melhorar o UniCarona. Hoje nenhuma ferramenta de estatísticas está ativa.</p></div>
            <input type="checkbox" class="lgpd-switch" id="lgpdEstat" role="switch" aria-labelledby="lgpdEstatTit" aria-describedby="lgpdEstatDesc">
          </div>
          <div class="lgpd-modal-botoes">
            <button type="button" class="pill pill-sec" data-lgpd="fechar">Cancelar</button>
            <button type="button" class="pill" data-lgpd="salvar">Salvar escolhas</button>
          </div>
        </div>
      </div>`);

    // Rodapé com acesso permanente à política e às preferências
    if (!document.body.hasAttribute("data-lgpd-sem-rodape")) {
      const rod = document.createElement("footer");
      rod.className = "lgpd-rodape";
      const interna = document.body.dataset.pagina && window.UniSessao && window.UniSessao.obter();
      rod.innerHTML = `<a href="privacidade.html">Política de privacidade</a>
        <button type="button" class="link-btn" data-lgpd="abrir">Preferências de cookies</button>
        ${interna ? '<button type="button" class="link-btn" data-lgpd="sair">Sair da conta</button>' : ""}`;
      (document.querySelector(".centro") || document.body).appendChild(rod);
    }
    if (!ler()) $q("lgpdBanner").classList.remove("oculto");
  }

  function confirmar(msg) {
    if (typeof toast === "function" && $q("toast")) toast(msg);
  }
  function decidir(estatisticas, msg) {
    gravar(estatisticas);
    $q("lgpdBanner").classList.add("oculto");
    fecharModal(false);
    confirmar(msg);
  }

  function abrirModal() {
    const atual = ler();
    $q("lgpdEstat").checked = !!(atual && atual.escolhas.estatisticas);
    foco = document.activeElement;
    $q("lgpdModal").classList.remove("oculto");
    $q("lgpdEstat").focus();
  }
  function fecharModal(devolverFoco = true) {
    $q("lgpdModal").classList.add("oculto");
    if (devolverFoco && foco && foco.focus) foco.focus();
  }

  // ---------- Eventos ----------
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lgpd]");
    if (b) {
      switch (b.dataset.lgpd) {
        case "aceitar": decidir(true, "Preferências salvas: todos os cookies aceitos"); break;
        case "recusar": decidir(false, "Preferências salvas: apenas os essenciais"); break;
        case "personalizar": case "abrir": abrirModal(); break;
        case "salvar": decidir($q("lgpdEstat").checked, "Preferências de privacidade salvas"); break;
        case "fechar": fecharModal(); break;
        case "sair": window.UniSessao && window.UniSessao.sair(); break;
      }
      return;
    }
    if (e.target.id === "lgpdModal") fecharModal();
  });
  document.addEventListener("keydown", (e) => {
    const m = $q("lgpdModal");
    if (!m || m.classList.contains("oculto")) return;
    if (e.key === "Escape") { e.stopPropagation(); fecharModal(); return; }
    if (e.key === "Tab") { // mantém o foco dentro do diálogo
      const f = [...m.querySelectorAll("button, input")];
      const primeiro = f[0], ultimo = f[f.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
    }
  }, true);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar);
  else montar();
})();
