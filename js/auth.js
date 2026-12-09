/* UniCarona CCI — acesso (login/cadastro). Demonstração: contas ficam no localStorage do navegador. */
const CHAVE_ESTADO = "unicarona_v3";          // mesmo armazenamento do restante do site
const CHAVE_CONTAS = "unicarona_contas";
const CHAVE_SESSAO = "unicarona_sessao";
const EMAIL_INSTITUCIONAL = /^[a-z]+(\.[a-z]+)*\d{7}@faculdadecci\.com\.br$/; // nome do usuário seguido de exatamente 7 números
const PAGINA_INICIAL = "index.html";

const $ = (id) => document.getElementById(id);

// Tema (igual ao site)
try { const s = JSON.parse(localStorage.getItem(CHAVE_ESTADO)); document.documentElement.dataset.tema = (s && s.tema) || "escuro"; }
catch (e) { document.documentElement.dataset.tema = "escuro"; }

// ---------- Armazenamento ----------
const lerContas = () => { try { return JSON.parse(localStorage.getItem(CHAVE_CONTAS)) || []; } catch (e) { return []; } };
const gravarContas = (c) => localStorage.setItem(CHAVE_CONTAS, JSON.stringify(c));
async function hashSenha(s) {
  if (window.crypto && crypto.subtle) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("unicarona:" + s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  return "plain:" + s;
}
function iniciarSessao(conta, lembrar) {
  const dados = JSON.stringify({ email: conta.email, nome: conta.nome, ts: Date.now() });
  (lembrar === false ? sessionStorage : localStorage).setItem(CHAVE_SESSAO, dados);
  // Sincroniza o perfil exibido no site, se o site já tiver sido aberto antes
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE_ESTADO));
    if (s && s.perfil) {
      s.perfil.nome = conta.nome;
      s.perfil.curso = `${conta.tipo === "professor" ? "Professor(a)" : "Aluno(a)"} • ${conta.curso}`;
      localStorage.setItem(CHAVE_ESTADO, JSON.stringify(s));
    }
  } catch (e) {}
}

// ---------- Validações / máscaras ----------
const soDigitos = (v) => v.replace(/\D/g, "");
const emailValido = (e) => EMAIL_INSTITUCIONAL.test(e);
const MSG_EMAIL = "Use seu e-mail institucional";
function cpfValido(cpf) {
  cpf = soDigitos(cpf);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  for (let t = 9; t < 11; t++) {
    let s = 0; for (let i = 0; i < t; i++) s += +cpf[i] * (t + 1 - i);
    if (((s * 10) % 11) % 10 !== +cpf[t]) return false;
  }
  return true;
}
const mascaraCPF = (v) => soDigitos(v).slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
function mascaraTel(v) {
  const d = soDigitos(v).slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
function forcaSenha(s) {
  let n = 0;
  if (s.length >= 8) n++;
  if (/[a-z]/.test(s) && /[A-Z]/.test(s)) n++;
  if (/\d/.test(s)) n++;
  if (/[^A-Za-z0-9]/.test(s) || s.length >= 12) n++;
  return s ? Math.max(1, n) : 0;
}

// ---------- Interface ----------
function erro(campoId, msg) {
  const c = $(campoId); if (!c) return false;
  c.classList.toggle("erro", !!msg);
  const m = c.querySelector(".msg-erro"); if (m) m.textContent = msg || "";
  return !msg;
}
function ligarSenha(inputId, btnId) {
  const i = $(inputId), b = $(btnId); if (!i || !b) return;
  b.onclick = () => { const v = i.type === "password"; i.type = v ? "text" : "password"; b.textContent = v ? "Ocultar" : "Mostrar"; b.setAttribute("aria-pressed", v); };
}
function aviso(texto, ok) {
  const a = $("alerta"); if (!a) return;
  a.textContent = texto; a.classList.toggle("ok", !!ok); a.classList.toggle("oculto", !texto);
}
