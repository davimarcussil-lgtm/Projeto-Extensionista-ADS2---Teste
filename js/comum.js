/* UniCarona CCI — núcleo compartilhado (estado, navegação, posts). Dados ficam no localStorage. */
const CHAVE = "unicarona_v3";
const $ = (id) => document.getElementById(id);

const IC = {
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  comment: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l1.9-5.6A8.4 8.4 0 1 1 21 11.5z"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  send: '<path d="m22 2-11 11"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  back: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
};
const I = (n, s = 20, cheio = false) =>
  `<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="${cheio ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

// ---------- Datas ----------
const p2 = (n) => String(n).padStart(2, "0");
const isoLocal = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
function dataOffset(dias) { const d = new Date(); d.setDate(d.getDate() + dias); return isoLocal(d); }
function formatarData(iso) {
  if (iso === dataOffset(0)) return "Hoje";
  if (iso === dataOffset(1)) return "Amanhã";
  const [a, m, d] = iso.split("-"); return `${d}/${m}/${a}`;
}
const encerrada = (p) => new Date(`${p.data}T${p.horario}`) < new Date();
function tempoRelativo(ts) {
  const min = Math.floor((Date.now() - ts) / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  return h < 24 ? `${h} h` : `${Math.floor(h / 24)} d`;
}
const hora = (ts) => { const d = new Date(ts); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };

// ---------- Estado ----------
function dadosIniciais() {
  const h = 3600000, agora = Date.now();
  const base = { curtidas: 0, curtido: false, solicitado: false, salvo: false, minha: false, valor: 0, comentarios: [], mostrarComentarios: false };
  return {
    perfil: { nome: "Você", curso: "Aluno(a) • Faculdade CCI" },
    tema: "escuro", seq: 5,
    notifs: [{ t: "Bem-vindo(a) ao UniCarona CCI! Publique ou procure uma carona.", nova: true }],
    chats: [
      { com: "Mariana Souza", msgs: [{ t: "Oi! Ainda tenho vagas na carona de amanhã 😊", ts: agora - 2 * h }] },
      { com: "Prof. Roberto Alves", msgs: [{ t: "Saio da Asa Sul às 17h45, ponto de encontro no metrô.", ts: agora - 5 * h }] }
    ],
    posts: [
      { ...base, id: 1, tipo: "oferta", autor: "Mariana Souza", papel: "Aluna • ADS", origem: "Taguatinga", destino: "Faculdade CCI", data: dataOffset(1), horario: "18:30", vagas: 3, ocupadas: 1, valor: 8, obs: "Saio pontualmente. Divido o combustível!", curtidas: 4, criado: agora - h, comentarios: [{ autor: "Pedro Lima", texto: "Tem vaga pro retorno também?" }] },
      { ...base, id: 2, tipo: "pedido", autor: "Lucas Andrade", papel: "Aluno • Direito", origem: "Ceilândia", destino: "Faculdade CCI", data: dataOffset(1), horario: "19:00", vagas: 1, ocupadas: 0, obs: "Alguém passando perto do Metrô Ceilândia Centro?", curtidas: 2, criado: agora - 3 * h },
      { ...base, id: 3, tipo: "oferta", autor: "Prof. Roberto Alves", papel: "Professor", origem: "Asa Sul", destino: "Faculdade CCI", data: dataOffset(2), horario: "17:45", vagas: 2, ocupadas: 0, obs: "Carro pequeno, só 2 vagas. Retorno depois das aulas.", curtidas: 9, criado: agora - 6 * h, comentarios: [{ autor: "Ana Clara", texto: "Que ótima iniciativa, professor!" }] },
      { ...base, id: 4, tipo: "oferta", autor: "Camila Rocha", papel: "Aluna • Sistemas de Informação", origem: "Samambaia", destino: "Faculdade CCI", data: dataOffset(3), horario: "18:00", vagas: 4, ocupadas: 4, valor: 10, obs: "Vagas esgotadas, mas posso abrir lista de espera!", curtidas: 6, criado: agora - 20 * h }
    ]
  };
}
function carregar() {
  try { const s = JSON.parse(localStorage.getItem(CHAVE)); if (s && s.posts) { s.chats = s.chats || []; return s; } } catch (e) {}
  return dadosIniciais();
}
let estado = carregar();
function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) {} }

// ---------- Utilitários ----------
function escapar(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
function iniciais(n) { return n.split(" ").filter(p => p && !/^Profa?\.$/.test(p)).slice(0, 2).map(p => p[0]).join("").toUpperCase() || "?"; }
function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.remove("oculto");
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.add("oculto"), 2600);
}
function notificar(texto) {
  estado.notifs.unshift({ t: texto, nova: true }); estado.notifs = estado.notifs.slice(0, 30);
  salvar(); renderNotificacoes();
}
const nomeDe = (p) => (p.minha ? estado.perfil.nome : p.autor);
const papelDe = (p) => (p.minha ? estado.perfil.curso : p.papel);

// ---------- Post ----------
function renderPost(p) {
  const fim = encerrada(p), livres = p.vagas - p.ocupadas, lotado = p.tipo === "oferta" && livres <= 0;
  const vagas = p.tipo === "oferta"
    ? `<div class="vagas ${lotado ? "lotado" : ""}"><span>${lotado ? "Sem vagas" : `${livres} de ${p.vagas} vagas livres`}</span><div class="barra"><i style="width:${Math.round(p.ocupadas / p.vagas * 100)}%"></i></div></div>`
    : `<div class="vagas"><span>Precisa de ${p.vagas} vaga(s)</span></div>`;
  let principal;
  if (p.minha) principal = `<button class="acao" data-acao="excluir" data-id="${p.id}" aria-label="Excluir">${I("trash", 18)}</button>`;
  else if (p.solicitado) principal = `<button class="pill pill-ok" data-acao="solicitar" data-id="${p.id}">${p.tipo === "oferta" ? "Vaga solicitada" : "Oferta enviada"}</button>`;
  else principal = `<button class="pill" data-acao="solicitar" data-id="${p.id}" ${lotado || fim ? "disabled" : ""}>${p.tipo === "oferta" ? "Solicitar vaga" : "Oferecer carona"}</button>`;
  const msg = p.minha ? "" : `<a class="acao" href="mensagens.html?com=${encodeURIComponent(p.autor)}" aria-label="Enviar mensagem" title="Enviar mensagem">${I("mail", 18)}</a>`;
  const coms = p.mostrarComentarios ? `<div class="comentarios">
    ${p.comentarios.map(c => `<div class="comentario"><div class="avatar av-sm">${iniciais(c.eu ? estado.perfil.nome : c.autor)}</div><div><strong>${escapar(c.eu ? estado.perfil.nome : c.autor)}</strong><p>${escapar(c.texto)}</p></div></div>`).join("")}
    <div class="novo-com"><input type="text" id="inputCom${p.id}" placeholder="Postar sua resposta" maxlength="200"><button class="pill" data-acao="enviarCom" data-id="${p.id}">Responder</button></div></div>` : "";
  return `<article class="post ${fim ? "encerrada" : ""}" id="post${p.id}">
    <div class="avatar">${iniciais(nomeDe(p))}</div>
    <div class="post-corpo">
      <div class="post-cab"><strong>${escapar(nomeDe(p))}</strong><span class="muted">${escapar(papelDe(p))} · ${tempoRelativo(p.criado)}</span>
        <span class="tag ${fim ? "tag-fim" : p.tipo === "oferta" ? "tag-oferta" : "tag-pedido"}">${fim ? "Encerrada" : p.tipo === "oferta" ? "Oferece" : "Procura"}</span></div>
      ${p.obs ? `<p class="obs">${escapar(p.obs)}</p>` : ""}
      <div class="rota">
        <div class="trecho"><i class="ponto o"></i><span>${escapar(p.origem)}</span></div>
        <div class="trecho"><i class="ponto d"></i><span>${escapar(p.destino)}</span></div>
        <div class="meta"><span>${formatarData(p.data)}</span><span>${p.horario}</span><span>${p.valor > 0 ? "R$ " + p.valor + " por pessoa" : "Sem custo"}</span></div>
        ${vagas}
      </div>
      <div class="post-acoes">
        <button class="acao" data-acao="comentar" data-id="${p.id}" aria-label="Comentários">${I("comment", 18)}<span>${p.comentarios.length || ""}</span></button>
        <button class="acao ${p.curtido ? "curtido" : ""}" data-acao="curtir" data-id="${p.id}" aria-label="Curtir">${I("heart", 18, p.curtido)}<span>${p.curtidas || ""}</span></button>
        <button class="acao ${p.salvo ? "salvo" : ""}" data-acao="salvar" data-id="${p.id}" aria-label="Salvar">${I("bookmark", 18, p.salvo)}</button>
        <button class="acao" data-acao="compartilhar" data-id="${p.id}" aria-label="Compartilhar">${I("share", 18)}</button>
        ${msg}${principal}
      </div>${coms}
    </div></article>`;
}

function ligarPosts(container, rerender) {
  container.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-acao]"); if (!btn) return;
    const id = Number(btn.dataset.id), post = estado.posts.find(p => p.id === id); if (!post) return;
    switch (btn.dataset.acao) {
      case "curtir": post.curtido = !post.curtido; post.curtidas += post.curtido ? 1 : -1; break;
      case "comentar": post.mostrarComentarios = !post.mostrarComentarios; salvar(); rerender(); if (post.mostrarComentarios) $("inputCom" + id)?.focus(); return;
      case "enviarCom": {
        const t = $("inputCom" + id).value.trim(); if (!t) return;
        post.comentarios.push({ autor: estado.perfil.nome, texto: t, eu: true }); salvar(); rerender(); $("inputCom" + id)?.focus(); return;
      }
      case "salvar": post.salvo = !post.salvo; toast(post.salvo ? "Adicionada aos itens salvos" : "Removida dos itens salvos"); break;
      case "compartilhar": {
        const txt = `${post.tipo === "oferta" ? "Carona" : "Pedido de carona"}: ${post.origem} → ${post.destino}, ${formatarData(post.data)} às ${post.horario} (UniCarona CCI)`;
        const ok = () => toast("Resumo copiado");
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, () => toast(txt)); else toast(txt);
        return;
      }
      case "solicitar":
        if (post.solicitado) { post.solicitado = false; if (post.tipo === "oferta") post.ocupadas--; toast("Solicitação cancelada"); }
        else {
          post.solicitado = true; if (post.tipo === "oferta") post.ocupadas++;
          const rota = `${post.origem} → ${post.destino}`;
          toast(post.tipo === "oferta" ? `Vaga solicitada com ${post.autor}` : `Oferta enviada para ${post.autor}`);
          notificar(post.tipo === "oferta" ? `Você solicitou uma vaga na carona de ${post.autor} (${rota}). Combine os detalhes em Mensagens.` : `Você ofereceu carona para ${post.autor} (${rota}).`);
        }
        break;
      case "excluir": if (!confirm("Excluir esta publicação?")) return; estado.posts = estado.posts.filter(p => p.id !== id); toast("Publicação excluída"); break;
    }
    salvar(); rerender();
  });
  container.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.id?.startsWith("inputCom")) container.querySelector(`[data-acao="enviarCom"][data-id="${e.target.id.slice(8)}"]`)?.click();
  });
}

// ---------- Estrutura comum (menu, lateral, notificações, perfil) ----------
function montarBase() {
  const pg = document.body.dataset.pagina;
  const it = (h, ic, t, k) => `<a class="nav-item ${pg === k ? "ativo" : ""}" href="${h}">${I(ic, 26, pg === k && ic === "home")}<span>${t}</span></a>`;
  $("nav").innerHTML = `<a href="index.html" class="nav-logo" aria-label="UniCarona CCI"><img src="../img/logo.png" alt=""></a>
    ${it("index.html", "home", "Página inicial", "inicio")}
    ${it("mensagens.html", "mail", "Mensagens", "mensagens")}
    <button class="nav-item" id="btnNotificacoes">${I("bell", 26)}<span>Notificações</span><b class="badge zero" id="badgeNotif">0</b></button>
    ${it("perfil.html", "user", "Perfil", "perfil")}
    <button class="nav-item" id="btnTema">${I("moon", 26)}<span>Tema</span></button>
    <a class="btn-postar" href="index.html#novo">Postar carona</a>
    <a class="nav-user" href="perfil.html"><div class="avatar" id="avatarNav"></div><div class="nav-user-txt"><strong id="nomeNav"></strong><span class="muted" id="cursoNav"></span></div></a>`;
  $("lateral").innerHTML = `<div class="busca">${I("search", 18)}<input type="search" id="campoBusca" placeholder="Buscar origem, destino ou pessoa" aria-label="Buscar"></div>
    <section class="painel"><h2>Trajetos em alta</h2><ul id="destinosAlta"></ul></section>
    <section class="painel"><h2>Dicas de segurança</h2><ul class="dicas"><li>Combine o encontro em local público e movimentado.</li><li>Confira nome e vínculo de quem vai dar a carona.</li><li>Compartilhe seu trajeto com alguém de confiança.</li></ul></section>`;
  document.body.insertAdjacentHTML("beforeend", `
    <div class="painel-notif oculto" id="painelNotif"><div class="pn-topo"><strong>Notificações</strong><span><button class="link-btn" id="limparNotif">Limpar</button><button class="link-btn" id="fecharNotif" aria-label="Fechar">${I("x", 16)}</button></span></div><ul id="listaNotif"></ul></div>
    <div class="modal-fundo oculto" id="modalPerfil"><form class="modal" id="formPerfil"><h2>Editar perfil</h2>
      <label>Nome<input type="text" id="perfNome" maxlength="30" required></label>
      <label>Curso<input type="text" id="perfCurso" maxlength="40" placeholder="Ex.: ADS, Direito, Pedagogia"></label>
      <div class="form-botoes"><button type="button" class="pill pill-sec" id="fecharPerfil">Cancelar</button><button type="submit" class="pill">Salvar</button></div></form></div>
    <div class="toast oculto" id="toast" role="status"></div>`);

  $("btnTema").onclick = () => { estado.tema = estado.tema === "escuro" ? "claro" : "escuro"; salvar(); aplicarTema(); };
  $("btnNotificacoes").onclick = () => {
    const pn = $("painelNotif"); pn.classList.toggle("oculto"); renderNotificacoes();
    if (!pn.classList.contains("oculto")) { estado.notifs.forEach(n => n.nova = false); salvar(); $("badgeNotif").classList.add("zero"); }
  };
  $("fecharNotif").onclick = () => $("painelNotif").classList.add("oculto");
  $("limparNotif").onclick = () => { estado.notifs = []; salvar(); renderNotificacoes(); };
  $("fecharPerfil").onclick = fecharPerfil;
  $("modalPerfil").onclick = (e) => { if (e.target.id === "modalPerfil") fecharPerfil(); };
  $("formPerfil").onsubmit = (e) => {
    e.preventDefault();
    estado.perfil.nome = $("perfNome").value.trim() || "Você";
    estado.perfil.curso = $("perfCurso").value.trim() || "Aluno(a) • Faculdade CCI";
    salvar(); renderIdentidade(); fecharPerfil(); toast("Perfil atualizado"); document.dispatchEvent(new Event("perfilAtualizado"));
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { fecharPerfil(); $("painelNotif").classList.add("oculto"); } });
  // Busca: no feed filtra na hora; nas outras páginas leva ao feed
  $("destinosAlta").onclick = (e) => { const li = e.target.closest("li[data-local]"); if (li) irParaBusca(li.dataset.local); };
  aplicarTema(); renderIdentidade(); renderNotificacoes(); atualizarLateral();
}
function irParaBusca(q) {
  if (document.body.dataset.pagina === "inicio") { $("campoBusca").value = q; $("campoBusca").dispatchEvent(new Event("input")); }
  else location.href = "index.html?q=" + encodeURIComponent(q);
}
function abrirPerfil() { $("perfNome").value = estado.perfil.nome; $("perfCurso").value = estado.perfil.curso; $("modalPerfil").classList.remove("oculto"); $("perfNome").focus(); }
function fecharPerfil() { $("modalPerfil").classList.add("oculto"); }
function aplicarTema() { document.documentElement.dataset.tema = estado.tema; }
function renderIdentidade() {
  const { nome, curso } = estado.perfil;
  $("avatarNav").textContent = iniciais(nome); $("nomeNav").textContent = nome; $("cursoNav").textContent = curso;
  document.querySelectorAll("[data-eu-avatar]").forEach(e => e.textContent = iniciais(nome));
}
function renderNotificacoes() {
  const novas = estado.notifs.filter(n => n.nova).length, b = $("badgeNotif");
  b.textContent = novas; b.classList.toggle("zero", !novas);
  $("listaNotif").innerHTML = estado.notifs.length ? estado.notifs.map(n => `<li class="${n.nova ? "nova" : ""}">${escapar(n.t)}</li>`).join("") : `<li class="vazia">Nenhuma notificação por enquanto.</li>`;
}
function atualizarLateral() {
  const cont = {};
  estado.posts.filter(p => !encerrada(p)).forEach(p => { cont[p.origem] = (cont[p.origem] || 0) + 1; });
  const top = Object.entries(cont).sort((a, b) => b[1] - a[1]).slice(0, 5);
  $("destinosAlta").innerHTML = top.length
    ? top.map(([l, n]) => `<li data-local="${escapar(l)}"><strong>${escapar(l)}</strong><span>${n} carona${n > 1 ? "s" : ""} ativa${n > 1 ? "s" : ""}</span></li>`).join("")
    : `<li class="vazia">Sem trajetos ativos.</li>`;
}
document.addEventListener("DOMContentLoaded", montarBase);
