/* UniCarona CCI — feed (página inicial). Depende de comum.js */
document.addEventListener("DOMContentLoaded", () => {
  const lista = $("listaPosts"), form = $("formCarona");
  let filtro = "todas", busca = "", ordem = "recentes";

  const TEXTOS = {
    todas: ["Nenhuma carona ainda", "Seja o primeiro a publicar um trajeto."],
    oferta: ["Sem ofertas", "Ninguém ofereceu carona ainda."],
    pedido: ["Sem pedidos", "Ninguém pediu carona ainda."],
    minhas: ["Você ainda não publicou", "Suas caronas e pedidos aparecem aqui."]
  };

  function filtrados() {
    const r = estado.posts.filter(p => {
      if (filtro === "oferta" && p.tipo !== "oferta") return false;
      if (filtro === "pedido" && p.tipo !== "pedido") return false;
      if (filtro === "minhas" && !p.minha) return false;
      return !busca || `${p.origem} ${p.destino} ${nomeDe(p)} ${p.obs}`.toLowerCase().includes(busca);
    });
    const t = (p) => new Date(`${p.data}T${p.horario}`).getTime();
    if (ordem === "recentes") r.sort((a, b) => b.criado - a.criado);
    if (ordem === "proximas") r.sort((a, b) => (encerrada(a) - encerrada(b)) || t(a) - t(b));
    if (ordem === "populares") r.sort((a, b) => b.curtidas - a.curtidas);
    return r;
  }
  function render() {
    const l = filtrados();
    lista.innerHTML = l.map(renderPost).join("");
    $("msgVazio").classList.toggle("oculto", l.length > 0);
    const [t, d] = busca ? ["Nada encontrado", "Tente outra origem, destino ou nome."] : TEXTOS[filtro];
    $("tituloVazio").textContent = t; $("textoVazio").textContent = d;
    atualizarLateral();
  }
  ligarPosts(lista, render);
  document.addEventListener("perfilAtualizado", render);

  // Compositor
  function abrirForm() {
    $("abrirForm").classList.add("oculto"); form.classList.remove("oculto");
    $("data").value = $("data").min = dataOffset(0); $("origem").focus();
  }
  function fecharForm() {
    form.classList.add("oculto"); $("abrirForm").classList.remove("oculto");
    form.reset(); $("contador").textContent = "0"; $("rotuloVagas").textContent = "Vagas";
  }
  $("abrirForm").onclick = abrirForm;
  $("vazioPublicar").onclick = () => { abrirForm(); scrollTo({ top: 0, behavior: "smooth" }); };
  $("cancelarForm").onclick = fecharForm;
  $("obs").oninput = (e) => { $("contador").textContent = e.target.value.length; };
  form.querySelectorAll("input[name=tipo]").forEach(r => r.onchange = () => { $("rotuloVagas").textContent = r.value === "oferta" ? "Vagas" : "Vagas necessárias"; });
  form.onsubmit = (e) => {
    e.preventDefault();
    const tipo = form.querySelector("input[name=tipo]:checked").value, data = $("data").value, horario = $("horario").value;
    if (new Date(`${data}T${horario}`) < new Date()) return toast("Escolha um horário que ainda não passou");
    estado.posts.unshift({
      id: estado.seq++, tipo, autor: estado.perfil.nome, papel: estado.perfil.curso,
      origem: $("origem").value.trim(), destino: $("destino").value.trim(), data, horario,
      vagas: parseInt($("vagas").value, 10) || 1, ocupadas: 0,
      valor: tipo === "oferta" ? Math.max(0, parseInt($("valor").value, 10) || 0) : 0,
      obs: $("obs").value.trim(), curtidas: 0, curtido: false, solicitado: false, salvo: false, minha: true,
      comentarios: [], mostrarComentarios: false, criado: Date.now()
    });
    fecharForm(); filtro = "todas"; ordem = "recentes"; busca = ""; $("campoBusca").value = ""; $("ordem").value = "recentes"; sync();
    salvar(); render(); scrollTo({ top: 0, behavior: "smooth" });
    toast(tipo === "oferta" ? "Carona publicada" : "Pedido publicado");
    notificar(tipo === "oferta" ? "Sua carona foi publicada no feed." : "Seu pedido de carona foi publicado no feed.");
  };

  // Filtros e busca
  const sync = () => document.querySelectorAll(".aba").forEach(a => a.classList.toggle("ativo", a.dataset.filtro === filtro));
  document.querySelectorAll(".aba").forEach(a => a.onclick = () => { filtro = a.dataset.filtro; sync(); render(); });
  $("ordem").onchange = (e) => { ordem = e.target.value; render(); };
  $("campoBusca").oninput = (e) => { busca = e.target.value.trim().toLowerCase(); render(); };

  const q = new URLSearchParams(location.search).get("q");
  if (q) { $("campoBusca").value = q; busca = q.toLowerCase(); }
  render();
  if (location.hash === "#novo") abrirForm();
});
