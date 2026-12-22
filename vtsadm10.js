/* Painel de edição da Vittalle Speciale.
   Edita os textos das páginas direto no navegador e publica no GitHub
   (repositório mecman-22/vittalle, branch main), que o GitHub Pages põe no ar.
   Cada pessoa entra com usuário e senha; a chave do GitHub fica cifrada em vtsadm10-contas.json. */
(() => {
  'use strict';
  if (window.top !== window.self) { document.documentElement.innerHTML = ''; return; }

  const OWNER = 'mecman-22', REPO = 'vittalle', BRANCH = 'main', API = 'https://api.github.com';
  const R = `/repos/${OWNER}/${REPO}`;
  const PAGES = [
    ['index.html', 'Início'], ['servicos.html', 'Serviços'], ['ocasioes.html', 'Ocasiões'], ['processo.html', 'Processo'],
    ['tecidos.html', 'Catálogo'], ['portfolio.html', 'Portfólio'], ['loja.html', 'Loja'],
    ['404.html', 'Página de erro (404)']
  ];
  const SK = 'vittalle-painel-sessao';          // sessão de quem entrou (neste navegador)
  const OLD_TK = 'vittalle-admin-token';          // chave guardada pela versão antiga do painel
  const CONTAS = 'vtsadm10-contas.json';          // contas de acesso (chaves cifradas)
  const ITER = 600000;                            // custo do PBKDF2: deixa cada tentativa de senha lenta
  const SEL = 'h1,h2,h3,h4,p,li,summary,figcaption,a,span,div,strong,em,b,dt,dd,td,th,button,label,small';
  const EXCL = 'header, nav, .foot-nav, .site-version, .menu-btn, .wa-panel, .lb, .tape-rail, .skip-link, .wa-float, .lightbox, .pick-bar, .sr-only, svg, [aria-hidden="true"], script, style, noscript';
  const SHARED = '.announce, .festas-bar, footer';
  const INLINE = new Set(['BR', 'EM', 'STRONG', 'B', 'I', 'SPAN', 'SMALL']);
  const NO_BREAK = new Set(['A', 'SUMMARY', 'BUTTON', 'SPAN', 'LABEL', 'STRONG', 'EM', 'B', 'SMALL', 'TD', 'TH', 'DT']);
  const VRE = /Versão 0\.0\.(\d{4}) \((\d{2}\/\d{2}\/\d{4})\)/;
  const EDITOR_CSS = `
    [data-ed]{ cursor:text; outline:1px dashed transparent; outline-offset:3px; transition:outline-color .15s, background-color .15s; }
    [data-ed]:hover{ outline-color:#4a7dff; }
    [data-ed].ed-shared:hover{ outline-color:#9b59d0; }
    [data-ed]:focus{ outline:2px solid #4a7dff; outline-offset:3px; }
    [data-ed].ed-changed{ outline:2px solid #e0a000 !important; background-color:rgba(255,196,0,.12) !important; }
    html{ scroll-behavior:auto !important; }
    img{ cursor:pointer; }
    [data-sel]{ outline:3px solid #0aa5a5 !important; outline-offset:4px; }
    .festas-only{ }`;

  const $ = (s) => document.querySelector(s);
  let token = '';
  let sess = null;         // { t: chave do GitHub, k: chave-mestra, u: usuário, n: nome, p: papel }
  let cur = null;          // { path, text, sha, commit }
  let editables = [];
  let busy = false;
  let afterLoad = null;    // mensagem a mostrar quando a prévia terminar de carregar

  /* ---------- GitHub ---------- */
  async function gh(path, opts = {}) {
    const headers = { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + token, 'X-GitHub-Api-Version': '2022-11-28' };
    if (opts.body) headers['Content-Type'] = 'application/json';
    const res = await fetch(API + path, { ...opts, headers, cache: 'no-store' });
    if (!res.ok) {
      let msg = '';
      try { msg = (await res.json()).message || ''; } catch (e) { /* sem corpo */ }
      const err = new Error(msg || ('HTTP ' + res.status));
      err.status = res.status;
      throw err;
    }
    return res.status === 204 ? null : res.json();
  }
  function b64utf8(b64) {
    const bin = atob(String(b64).replace(/\s/g, ''));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  }
  async function headSha() { return (await gh(`${R}/git/ref/heads/${BRANCH}`)).object.sha; }
  async function getFile(path, ref) {
    const r = await gh(`${R}/contents/${path}?ref=${encodeURIComponent(ref)}`);
    return { text: b64utf8(r.content), sha: r.sha };
  }
  function human(e) {
    if (e && e.userMsg) return e.userMsg;
    const s = e && e.status;
    if (s === 401) return 'O GitHub recusou a chave guardada no painel (ela pode ter vencido). Um administrador precisa entrar e usar "Usuários → Renovar a chave do GitHub".';
    if (s === 403) return 'O GitHub recusou a ação. A chave do painel precisa ter a permissão "Contents: Read and write" no repositório vittalle. Detalhe: ' + e.message;
    if (s === 404) return 'O GitHub não deixou a chave do painel ver o repositório mecman-22/vittalle. Confira se o repositório foi marcado ao criar a chave.';
    if (s === 409 || s === 422) return 'O site foi alterado em outro lugar enquanto você editava. Suas edições continuam na tela: anote os textos, recarregue a página e aplique de novo.';
    if (e instanceof TypeError) return 'Sem conexão com o GitHub. Confira a internet e tente de novo.';
    return 'Erro: ' + (e && e.message || e);
  }
  function fail(msg) { const e = new Error(msg); e.userMsg = msg; return e; }

  /* ---------- texto ---------- */
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escAttr = (s) => esc(s).replace(/"/g, '&quot;');
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
  function plain(html) {
    return new DOMParser().parseFromString('<!DOCTYPE html><body>' + html.replace(/<br\s*\/?>/gi, ' <br>'), 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
  }
  // Converte o conteúdo editado em HTML simples e seguro (só texto, quebras e ênfases).
  function clean(root) {
    let out = '';
    const walk = (n) => {
      for (const c of n.childNodes) {
        if (c.nodeType === 3) { out += esc(c.data.replace(/\u00a0/g, ' ')); continue; }
        if (c.nodeType !== 1) continue;
        const t = c.tagName;
        if (t === 'BR') { out += '<br>'; continue; }
        if (INLINE.has(t)) {
          let attrs = '';
          for (const a of ['class', 'aria-hidden', 'lang']) if (c.hasAttribute(a) && c.getAttribute(a)) attrs += ` ${a}="${escAttr(c.getAttribute(a))}"`;
          if (t === 'SPAN' && !attrs) { walk(c); continue; }
          const tag = t.toLowerCase();
          out += `<${tag}${attrs}>`; walk(c); out += `</${tag}>`;
          continue;
        }
        if ((t === 'DIV' || t === 'P') && out && !out.endsWith('<br>')) out += '<br>';
        walk(c);
      }
    };
    walk(root);
    return out.replace(/(<br>)+$/, '');
  }
  const NAMED = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\u00a0': '&nbsp;', '"': '&quot;', "'": '&#39;|&apos;', '—': '&mdash;', '–': '&ndash;', '©': '&copy;', '…': '&hellip;', '·': '&middot;', '→': '&rarr;', '“': '&ldquo;', '”': '&rdquo;' };
  function charRx(ch) {
    if (/[A-Za-z0-9 ]/.test(ch)) return escRe(ch);
    const code = ch.codePointAt(0);
    const alts = [escRe(ch), '&#' + code + ';', '&#x' + code.toString(16) + ';', '&#x' + code.toString(16).toUpperCase() + ';'];
    if (NAMED[ch]) alts.push(NAMED[ch]);
    return '(?:' + alts.join('|') + ')';
  }
  // Expressão que acha no arquivo original o trecho que o navegador mostrou,
  // tolerando diferenças de espaços, aspas de atributos e entidades.
  function innerRx(inner) {
    return inner.split(/(<[^>]+>)/).map((p) => {
      if (!p) return '';
      if (p[0] === '<') {
        const m = p.match(/^<(\/?)([a-zA-Z][a-zA-Z0-9]*)/);
        return m ? '<' + m[1] + m[2] + '\\b[^>]*>' : escRe(p);
      }
      const raw = p.replace(/&nbsp;/g, '\u00a0').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      let r = '', ws = false;
      for (const ch of raw) {
        if (/\s/.test(ch) && ch !== '\u00a0') { if (!ws) r += '\\s+'; ws = true; continue; }
        ws = false;
        r += charRx(ch);
      }
      return r;
    }).join('');
  }
  function syncJsonLd(src, oldText, newText) {
    let n = 0;
    const so = JSON.stringify(oldText), sn = JSON.stringify(newText);
    const out = src.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (m, a, body, c) => {
      const parts = body.split(so);
      if (parts.length < 2) return m;
      n += parts.length - 1;
      const nb = parts.join(sn);
      JSON.parse(nb);
      return a + nb + c;
    });
    return { src: out, n };
  }
  function brDate() {
    return new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
  }
  const short = (s, n = 110) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  // Mostra só o trecho que mudou, com um pouco de contexto, para textos longos.
  function diffPair(o, n) {
    if (o.length <= 90 && n.length <= 90) return [o, n];
    let a = 0;
    while (a < o.length && a < n.length && o[a] === n[a]) a++;
    let b = 0;
    while (b < o.length - a && b < n.length - a && o[o.length - 1 - b] === n[n.length - 1 - b]) b++;
    const cut = (t) => {
      const from = Math.max(0, a - 30), to = Math.min(t.length, t.length - b + 30);
      return (from > 0 ? '…' : '') + short(t.slice(from, to), 140) + (to < t.length ? '…' : '');
    };
    return [cut(o), cut(n)];
  }

  // Nome de quem publicou, limpo para entrar no histórico (só letras, números e sinais simples).
  function safeName(s) { return String(s).replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  function editorName() { return sess ? (safeName(sess.n) || safeName(sess.u)) : ''; }
  function editorLabel() {
    const n = editorName();
    if (!n) return 'por uma conta não identificada';
    return n.toLowerCase() === 'mec' ? 'pelo Mec' : `por ${n}`;
  }

  /* ---------- interface ---------- */
  function setStatus(msg, kind = '') {
    const s = $('#status');
    s.textContent = msg;
    s.className = 'status ' + kind;
  }
  function pageLabel(path) { return (PAGES.find((p) => p[0] === path) || [path, path])[1]; }
  function changed() { return editables.filter((el) => el.classList.contains('ed-changed')); }

  /* ---------- contas e senhas ----------
     A chave do GitHub fica cifrada (AES-GCM) com uma chave-mestra aleatória.
     Cada usuário guarda a chave-mestra cifrada com a própria senha (PBKDF2-SHA256).
     O arquivo de contas é público no repositório, mas sem a senha não serve para nada. */
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = (u8) => { let x = ''; for (const c of u8) x += String.fromCharCode(c); return btoa(x); };
  const unb64 = (x) => Uint8Array.from(atob(x), (c) => c.charCodeAt(0));
  const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
  async function pwKey(pw, salt, iter) {
    const base = await crypto.subtle.importKey('raw', enc.encode(pw.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function seal(key, bytes) {
    const iv = rand(12);
    return { iv: b64(iv), ct: b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes))) };
  }
  async function unseal(key, box) {
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)));
  }
  const master = (raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function wrapFor(usuario, nome, papel, senha, kRaw) {
    const sal = rand(16);
    const box = await seal(await pwKey(senha, sal, ITER), kRaw);
    return { usuario, nome, papel, sal: b64(sal), iter: ITER, iv: box.iv, ct: box.ct };
  }
  async function sealToken(kRaw, tok) { return seal(await master(kRaw), enc.encode(tok)); }
  async function openToken(kRaw, box) { return dec.decode(await unseal(await master(kRaw), box)); }

  const normUser = (u) => String(u || '').trim().toLowerCase();
  function checkUser(u) { if (!/^[a-z0-9._-]{3,30}$/.test(u)) throw fail('O usuário deve ter de 3 a 30 letras sem acento, números, ponto, hífen ou sublinhado (ex.: joao.silva).'); }
  function checkPass(pw, pw2, u) {
    if (pw.length < 8) throw fail('A senha precisa ter pelo menos 8 caracteres.');
    if (pw2 !== undefined && pw !== pw2) throw fail('As duas senhas não são iguais.');
    if (u && pw.toLowerCase().includes(u)) throw fail('A senha não pode conter o nome de usuário.');
  }
  function checkToken(t) { if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(t)) throw fail('Essa não parece uma chave do GitHub. Ela começa com "github_pat_".'); }
  function genPass() {
    const A = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const r = rand(15);
    let out = '';
    for (let i = 0; i < 15; i++) out += (i === 5 || i === 10) ? '-' : A[r[i] % A.length];
    return out;
  }
  function validContas(d) {
    return d && d.versao === 1 && d.chave && typeof d.chave.iv === 'string' && Array.isArray(d.usuarios) &&
      d.usuarios.every((x) => x && typeof x.usuario === 'string' && typeof x.sal === 'string' && typeof x.iv === 'string' && typeof x.ct === 'string');
  }
  // Lê as contas pela API do GitHub (sempre atualizado); se o limite da API acabar, usa a cópia do site.
  async function readContas() {
    const headers = { 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    if (token) headers.Authorization = 'Bearer ' + token;
    let res;
    try { res = await fetch(`${API}${R}/contents/${CONTAS}?ref=${BRANCH}`, { headers, cache: 'no-store' }); } catch (e) { res = null; }
    if (res && res.status === 401 && headers.Authorization) {   // chave vencida: lê as contas sem ela
      delete headers.Authorization;
      try { res = await fetch(`${API}${R}/contents/${CONTAS}?ref=${BRANCH}`, { headers, cache: 'no-store' }); } catch (e) { res = null; }
    }
    if (res && res.status === 404) return null;
    if (res && res.ok) {
      const j = await res.json();
      const data = JSON.parse(b64utf8(j.content));
      if (!validContas(data)) throw fail('O arquivo de contas do painel está danificado. Peça ajuda ao Claude.');
      return { data, sha: j.sha };
    }
    const r2 = await fetch(CONTAS + '?t=' + Date.now(), { cache: 'no-store' });
    if (r2.status === 404) return null;
    if (!r2.ok) throw fail('Não consegui ler as contas do painel. Confira a internet e tente de novo em alguns minutos.');
    const data = await r2.json();
    if (!validContas(data)) throw fail('O arquivo de contas do painel está danificado. Peça ajuda ao Claude.');
    return { data, sha: null };
  }
  async function saveContas(mutate, msg) {
    const c = await readContas();
    if (!c || !c.sha) throw fail('Não consegui ler a versão atual das contas. Tente de novo.');
    const data = await mutate(c.data);
    const by = editorName();
    const body = { message: msg + (by ? ' — por ' + by : ''), content: b64(enc.encode(JSON.stringify(data, null, 2) + '\n')), branch: BRANCH, sha: c.sha };
    await gh(`${R}/contents/${CONTAS}`, { method: 'PUT', body: JSON.stringify(body) });
    return data;
  }

  /* ---------- entrar e sair ---------- */
  function showLogin(msg) {
    $('#app').hidden = true;
    $('#setup').hidden = true;
    $('#login').hidden = false;
    $('#loginMsg').textContent = msg || '';
    readContas().then((c) => { $('#setupLink').hidden = !!c; }).catch(() => { $('#setupLink').hidden = true; });
  }
  function saveSess(remember) {
    const v = JSON.stringify(sess);
    sessionStorage.setItem(SK, v);
    if (remember) localStorage.setItem(SK, v);
    else if (remember === false) localStorage.removeItem(SK);
    else if (localStorage.getItem(SK)) localStorage.setItem(SK, v);
  }
  function clearSess() {
    sessionStorage.removeItem(SK); localStorage.removeItem(SK);
    sessionStorage.removeItem(OLD_TK); localStorage.removeItem(OLD_TK);
    sess = null; token = '';
  }
  async function login(usuario, senha, remember) {
    const u = normUser(usuario);
    const c = await readContas();
    if (!c) throw fail('O painel ainda não foi configurado. Clique em "Primeira configuração".');
    const rec = c.data.usuarios.find((x) => x.usuario === u);
    let kRaw;
    try {
      const k = await pwKey(senha, rec ? unb64(rec.sal) : rand(16), rec ? rec.iter : ITER);
      if (!rec) throw new Error('x');
      kRaw = await unseal(k, rec);
    } catch (e) { throw fail('Usuário ou senha incorretos.'); }
    const tok = await openToken(kRaw, c.data.chave);
    sess = { t: tok, k: b64(kRaw), u: rec.usuario, n: rec.nome, p: rec.papel };
    await start(remember);
  }
  async function start(remember) {
    token = sess.t;
    saveSess(remember);
    $('#login').hidden = true;
    $('#setup').hidden = true;
    $('#app').hidden = false;
    $('#who').textContent = (sess.n || sess.u);
    $('#who').title = 'Conectado como ' + (sess.n || sess.u);
    $('#usersBtn').hidden = sess.p !== 'admin';
    $('#histBox').hidden = sess.p !== 'admin';
    try {
      const r = await gh(R);
      if (r.permissions && r.permissions.push === false) throw fail('A chave do painel não tem permissão para alterar o site.');
    } catch (e) {
      if (e.status === 401 && sess.p === 'admin') { openUsers('A chave do GitHub do painel venceu ou foi apagada. Crie uma nova e cole em "Renovar a chave do GitHub", abaixo.', 'err'); setStatus(human(e), 'err'); return; }
      if (e.status === 401) { clearSess(); showLogin('A chave do GitHub do painel venceu. Peça a um administrador para entrar e renová-la.'); return; }
      throw e;
    }
    try { await loadPage($('#page').value || 'index.html'); } catch (e) { setStatus(human(e), 'err'); }
    loadHistory();
  }
  // Ao abrir a página: retoma a sessão guardada, se a pessoa ainda tiver acesso.
  async function boot() {
    sessionStorage.removeItem(OLD_TK); localStorage.removeItem(OLD_TK);
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(SK) || localStorage.getItem(SK) || 'null'); } catch (e) { saved = null; }
    if (!saved || !saved.k || !saved.u) { showLogin(); return; }
    try {
      const c = await readContas();
      const rec = c && c.data.usuarios.find((x) => x.usuario === saved.u);
      if (!rec) { clearSess(); showLogin('O seu acesso ao painel foi removido.'); return; }
      const tok = await openToken(unb64(saved.k), c.data.chave);
      sess = { t: tok, k: saved.k, u: rec.usuario, n: rec.nome, p: rec.papel };
      await start();
    } catch (e) {
      clearSess();
      showLogin(e.userMsg || 'Entre de novo com o seu usuário e senha.');
    }
  }
  async function setupPanel(tok, nome, usuario, senha, senha2) {
    tok = tok.trim(); checkToken(tok);
    const u = normUser(usuario); checkUser(u); checkPass(senha, senha2, u);
    nome = safeName(nome) || u;
    token = tok;
    const r = await gh(R);
    if (r.permissions && r.permissions.push === false) throw fail('Essa chave não tem permissão para alterar o site.');
    if (await readContas()) throw fail('O painel já foi configurado. Volte e entre com usuário e senha.');
    const kRaw = rand(32);
    const data = {
      versao: 1,
      aviso: 'Contas do painel de edição. As chaves estão cifradas com as senhas; não edite este arquivo à mão.',
      chave: await sealToken(kRaw, tok),
      usuarios: [await wrapFor(u, nome, 'admin', senha, kRaw)]
    };
    const body = { message: 'Painel: primeira configuração das contas de acesso — por ' + nome, content: b64(enc.encode(JSON.stringify(data, null, 2) + '\n')), branch: BRANCH };
    await gh(`${R}/contents/${CONTAS}`, { method: 'PUT', body: JSON.stringify(body) });
    sess = { t: tok, k: b64(kRaw), u, n: nome, p: 'admin' };
    await start(false);
  }
  function logout() {
    if (dirty() && !confirm('Há mudanças não publicadas. Sair mesmo assim?')) return;
    clearSess();
    $('#histBox').hidden = true; $('#hist').textContent = '';
    editables = [];
    $('#frame').srcdoc = '';
    showLogin('Você saiu do painel.');
  }

  /* ---------- usuários (só administradores) ---------- */
  function udMsg(msg, kind = '') { const s = $('#udMsg'); s.textContent = msg; s.className = 'status ' + kind; s.hidden = !msg; }
  async function renderUsers() {
    const ul = $('#udList');
    ul.textContent = 'Carregando…';
    const c = await readContas();
    ul.textContent = '';
    for (const x of c.data.usuarios) {
      const li = document.createElement('li');
      const t = document.createElement('span');
      t.textContent = `${x.nome || x.usuario} · ${x.usuario} · ${x.papel === 'admin' ? 'administrador' : 'editor'}${x.usuario === sess.u ? ' (você)' : ''}`;
      li.append(t);
      if (x.usuario !== sess.u) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Remover';
        b.onclick = () => guard(async () => {
          if (!confirm(`Remover o acesso de ${x.nome || x.usuario}?`)) return;
          await saveContas((d) => { d.usuarios = d.usuarios.filter((y) => y.usuario !== x.usuario); return d; }, `Painel: remove o acesso de ${safeName(x.nome || x.usuario)}`);
          udMsg(`Acesso de ${x.nome || x.usuario} removido. Se não confia mais nessa pessoa, use também "Renovar a segurança", abaixo.`, 'ok');
          renderUsers();
        });
        li.append(b);
      }
      ul.append(li);
    }
  }
  async function guard(fn) {
    document.querySelectorAll('#usersDlg button, #usersDlg input, #usersDlg select').forEach((x) => { x.disabled = true; });
    udMsg('Salvando… isso leva alguns segundos.');
    try { await fn(); if ($('#udMsg').textContent.startsWith('Salvando')) udMsg(''); } catch (e) { udMsg(human(e), 'err'); }
    finally { document.querySelectorAll('#usersDlg button, #usersDlg input, #usersDlg select').forEach((x) => { x.disabled = false; }); }
  }
  function openUsers(msg, kind) {
    const d = $('#usersDlg');
    if (!d.open) d.showModal();
    udMsg(msg || '', kind);
    renderUsers().catch((e) => udMsg(human(e), 'err'));
  }

  /* ---------- mapa do arquivo ----------
     Acha, no texto do arquivo, onde começa e termina cada elemento, na mesma ordem
     em que o navegador monta a página. Assim cada mudança feita na prévia vira uma
     troca exata de trecho no arquivo, sem reescrever o resto. */
  const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
  const RAW = new Set(['script', 'style', 'textarea', 'title']);
  function tokenize(src) {
    const els = [], stack = [], low = src.toLowerCase(), n = src.length;
    let i = 0;
    while (i < n) {
      const lt = src.indexOf('<', i);
      if (lt < 0) break;
      if (src.startsWith('<!--', lt)) { const e = src.indexOf('-->', lt + 4); if (e < 0) throw fail('Comentário sem fim no arquivo.'); i = e + 3; continue; }
      const c1 = src[lt + 1];
      if (c1 === '!' || c1 === '?') { i = src.indexOf('>', lt) + 1 || n; continue; }
      if (c1 === '/') {
        const m = /^<\/([a-zA-Z][a-zA-Z0-9-]*)\s*>/.exec(src.slice(lt, lt + 80));
        if (!m) { i = lt + 1; continue; }
        const name = m[1].toLowerCase();
        let k = stack.length - 1;
        while (k >= 0 && els[stack[k]].tag !== name) k--;
        if (k < 0) { i = lt + m[0].length; continue; }
        for (let j = stack.length - 1; j > k; j--) { const el = els[stack[j]]; el.close = lt; el.end = lt; }
        const el = els[stack[k]];
        el.close = lt; el.end = lt + m[0].length;
        stack.length = k;
        i = el.end;
        continue;
      }
      const m = /^<([a-zA-Z][a-zA-Z0-9-]*)/.exec(src.slice(lt, lt + 60));
      if (!m) { i = lt + 1; continue; }
      const name = m[1].toLowerCase();
      let j = lt + m[0].length, q = null;
      while (j < n) { const c = src[j]; if (q) { if (c === q) q = null; } else if (c === '"' || c === "'") q = c; else if (c === '>') break; j++; }
      const openEnd = j + 1;
      const el = { tag: name, start: lt, openEnd, close: openEnd, end: openEnd, parent: stack.length ? stack[stack.length - 1] : -1 };
      els.push(el);
      if (VOID.has(name) || src[j - 1] === '/') { i = openEnd; continue; }
      if (RAW.has(name)) {
        const e = low.indexOf('</' + name, openEnd);
        if (e < 0) throw fail('Bloco <' + name + '> sem fim no arquivo.');
        el.close = e; el.end = src.indexOf('>', e) + 1; i = el.end; continue;
      }
      stack.push(els.length - 1);
      i = openEnd;
    }
    for (const k of stack) { const el = els[k]; el.close = n; el.end = n; }
    return els;
  }
  // Elementos da prévia na ordem do arquivo (sem os que o painel acrescenta).
  function domOrder(doc) { return [...doc.querySelectorAll('*')].filter((x) => !x.hasAttribute('data-adm')); }

  function setAttrSrc(src, i, name, value) {
    const t = tokenize(src)[i];
    let tag = src.slice(t.start, t.openEnd);
    const re = new RegExp('\\s' + name + '(?=[\\s=>/])(\\s*=\\s*("[^"]*"|\'[^\']*\'|[^\\s>]+))?', 'i');
    if (value === null) tag = tag.replace(re, '');
    else if (re.test(tag)) tag = tag.replace(re, ' ' + name + '="' + escAttr(value) + '"');
    else tag = tag.replace(/\s*(\/?)>$/, (mm, sl) => ' ' + name + '="' + escAttr(value) + '"' + (sl ? ' /' : '') + '>');
    return src.slice(0, t.start) + tag + src.slice(t.openEnd);
  }
  function lineIndent(src, pos) { let s = pos; while (s > 0 && (src[s - 1] === ' ' || src[s - 1] === '\t')) s--; return src[s - 1] === '\n' || s === 0 ? src.slice(s, pos) : ''; }
  function removeSrc(src, i) {
    const t = tokenize(src)[i];
    let s = t.start;
    while (s > 0 && (src[s - 1] === ' ' || src[s - 1] === '\t')) s--;
    if (src[s - 1] === '\n') s--; else s = t.start;
    return src.slice(0, s) + src.slice(t.end);
  }
  function uniqueId(src, id) { let k = 2; while (src.includes('id="' + id + '-' + k + '"')) k++; return id + '-' + k; }
  function duplicateSrc(src, i) {
    const t = tokenize(src)[i];
    let block = src.slice(t.start, t.end);
    block = block.replace(/(\sid=")([^"]+)(")/g, (mm, a, id, c) => a + uniqueId(src, id) + c);
    const ind = lineIndent(src, t.start);
    return src.slice(0, t.end) + (ind ? '\n' + ind : '') + block + src.slice(t.end);
  }
  function siblings(toks, i) { const p = toks[i].parent; const out = []; toks.forEach((x, k) => { if (x.parent === p) out.push(k); }); return out; }
  function moveSrc(src, i, dir) {
    const toks = tokenize(src);
    const sib = siblings(toks, i), at = sib.indexOf(i), other = sib[at + dir];
    if (other === undefined) return null;
    const a = toks[Math.min(i, other)], b = toks[Math.max(i, other)];
    return src.slice(0, a.start) + src.slice(b.start, b.end) + src.slice(a.end, b.start) + src.slice(a.start, a.end) + src.slice(b.end);
  }
  function countIn(toks, i) { const t = toks[i]; return toks.filter((x) => x.start >= t.start && x.start < t.end).length; }

  /* ---------- itens que podem ser duplicados, movidos ou removidos ---------- */
  const ITEMS = [
    ['.faq details', 'Pergunta frequente'], ['.cat', 'Categoria'], ['.oc', 'Ocasião'], ['#grid .item', 'Peça da vitrine'],
    ['.pf-item', 'Peça do portfólio'], ['.perks li', 'Diferencial'], ['.steps li', 'Etapa do processo'], ['.svc', 'Serviço'],
    ['.moment', 'Momento'], ['.who li', 'Item da lista'], ['.dress article', 'Tipo de traje'], ['.malha-item', 'Tecido do catálogo'],
    ['.malha-sub', 'Linha de tecidos'], ['.hours div', 'Linha de horário'], ['.store-pics figure', 'Foto da loja']
  ];
  const LOCKED = 'header, nav, footer, .announce, .festas-bar, .tape-rail, .lightbox, .lb, .pick-bar, .skip-link, .wa-float, .wa-panel, .menu-btn';

  /* ---------- carregar e mostrar ---------- */
  function newState(path, text, sha, commit) {
    return { path, base: text, work: text, sha, commit, undo: [], log: [], shared: [], ld: [], files: {}, dims: {} };
  }
  function dirty() { return !!cur && (changed().length > 0 || cur.log.length > 0); }
  let selected = null;     // índice do elemento selecionado na prévia
  let scrollKeep = null;
  let pendingTexts = null; // textos em edição que voltam depois de desfazer
  const previews = {};     // fotos novas desta sessão: caminho -> data URL (para a prévia antes de publicar)

  async function loadPage(path, ref) {
    setStatus('Carregando ' + pageLabel(path) + '…');
    const commit = ref || await headSha();
    const f = await getFile(path, commit);
    cur = newState(path, f.text, f.sha, commit);
    selected = null; scrollKeep = null;
    $('#page').value = path;
    renderPreview();
  }
  function renderPreview() {
    const doc = new DOMParser().parseFromString(cur.work, 'text/html');
    const order = domOrder(doc);
    const toks = tokenize(cur.work);
    cur.mapOk = order.length === toks.length && order.every((el, k) => el.tagName.toLowerCase() === toks[k].tag);
    order.forEach((el, k) => el.setAttribute('data-i', String(k)));
    doc.querySelectorAll('script').forEach((s) => { s.setAttribute('type', 'text/plain'); s.removeAttribute('src'); });
    doc.querySelectorAll('meta[http-equiv]').forEach((x) => x.removeAttribute('http-equiv'));
    doc.querySelectorAll('base').forEach((x) => x.setAttribute('href', location.origin + '/'));
    if (!doc.querySelector('base')) { const b = doc.createElement('base'); b.href = location.origin + '/'; b.setAttribute('data-adm', ''); doc.head.prepend(b); }
    doc.querySelectorAll('img[src], source[srcset], img[srcset]').forEach((x) => {
      for (const at of ['src', 'srcset']) {
        const v = x.getAttribute(at);
        if (v) x.setAttribute(at, v.replace(/img\/painel\/[\w.-]+\.jpg/g, (p) => previews[p] || p));
      }
    });
    if ($('#festas').checked) doc.documentElement.classList.add('festas');
    const st = doc.createElement('style');
    st.setAttribute('data-adm', '');
    st.textContent = EDITOR_CSS;
    doc.head.append(st);
    const frame = $('#frame');
    const old = frame.contentWindow && frame.contentWindow.scrollY;
    if (scrollKeep === null && old) scrollKeep = old;
    frame.onload = () => { if (frame.srcdoc) setupFrame(frame.contentDocument); };
    frame.srcdoc = '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
  }
  function leafish(el) {
    if (!el.textContent.trim()) return false;
    for (const c of el.querySelectorAll('*')) if (!INLINE.has(c.tagName)) return false;
    return true;
  }
  const idx = (el) => (el && el.getAttribute ? +el.getAttribute('data-i') : -1);
  function setupFrame(doc) {
    editables = [];
    for (const el of doc.body.querySelectorAll(SEL)) {
      if (el.closest('[data-ed]') || el.closest(EXCL) || !leafish(el)) continue;
      el.__orig = el.innerHTML;
      el.__origClean = clean(el);
      el.__shared = !!el.closest(SHARED);
      el.dataset.ed = '1';
      editables.push(el);
    }
    editables.forEach((el) => {
      el.contentEditable = 'true';
      el.spellcheck = true;
      if (el.__shared) { el.classList.add('ed-shared'); el.title = 'Este texto se repete em todas as páginas: a mudança vale para todas.'; }
    });
    doc.querySelectorAll('details').forEach((d) => { d.open = true; });

    doc.addEventListener('click', (e) => {
      if (!e.target.closest) return;
      if (e.target.closest('a, summary, button, label')) e.preventDefault();
      select(e.target);
    }, true);
    doc.addEventListener('submit', (e) => e.preventDefault(), true);
    doc.addEventListener('dragstart', (e) => e.preventDefault(), true);
    doc.addEventListener('drop', (e) => e.preventDefault(), true);
    doc.addEventListener('input', (e) => { const el = e.target.closest && e.target.closest('[data-ed]'); if (el) refresh(el); });
    doc.addEventListener('paste', (e) => {
      const el = e.target.closest ? e.target.closest('[data-ed]') : (e.target.parentElement && e.target.parentElement.closest('[data-ed]'));
      if (!el) return;
      e.preventDefault();
      const t = (e.clipboardData.getData('text/plain') || '').replace(/\s*\n\s*/g, ' ');
      doc.execCommand('insertText', false, t);
    });
    doc.addEventListener('keydown', (e) => {
      const el = e.target.closest && e.target.closest('[data-ed]');
      if (!el) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        if (!NO_BREAK.has(el.tagName)) doc.execCommand('insertLineBreak');
      }
      if (e.key === 'Escape') el.blur();
    });
    if (pendingTexts) {
      for (const [i, html] of pendingTexts) { const el = doc.querySelector('[data-i="' + i + '"][data-ed]'); if (el) { el.innerHTML = html; el.classList.toggle('ed-changed', clean(el) !== el.__origClean); } }
      pendingTexts = null;
    }
    if (scrollKeep) { doc.defaultView.scrollTo(0, scrollKeep); scrollKeep = null; }
    const keep = selected;
    selected = null;
    if (keep !== null && keep >= 0) { const el = doc.querySelector('[data-i="' + keep + '"]'); if (el) select(el, true); }
    else renderInspector();
    renderPageForm(doc);
    renderEdits();
    if (!cur.mapOk) setStatus('Nesta página só dá para editar textos: o arquivo tem um formato que o painel não reconhece por inteiro. Peça ao Claude para conferir.', 'err');
    else if (afterLoad) { setStatus(afterLoad, 'ok'); afterLoad = null; }
    else setStatus(pageLabel(cur.path) + ': clique num texto para escrever, ou numa foto, link ou item para ver as opções ao lado.', 'ok');
  }
  function refresh(el) {
    el.classList.toggle('ed-changed', clean(el) !== el.__origClean);
    renderEdits();
  }

  /* ---------- seleção e opções ---------- */
  function fdoc() { return $('#frame').contentDocument; }
  function select(target, quiet) {
    const doc = fdoc();
    doc.querySelectorAll('[data-sel]').forEach((x) => x.removeAttribute('data-sel'));
    selected = null;
    if (!cur.mapOk || target.closest(LOCKED)) { renderInspector(); return; }
    const img = target.closest('img');
    const item = itemOf(target);
    const link = target.closest('a');
    const focus = img || link || item;
    if (!focus) { renderInspector(); return; }
    focus.setAttribute('data-sel', '');
    selected = idx(focus);
    renderInspector(target);
    if (!quiet) $('#inspector').scrollIntoView({ block: 'nearest' });
  }
  function itemOf(el) {
    for (const [s, name] of ITEMS) { const it = el.closest(s); if (it && !it.closest(LOCKED)) return Object.assign(it, { __kind: name }); }
    return null;
  }
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) { if (k === 'on') for (const [ev, fn] of Object.entries(v)) e.addEventListener(ev, fn); else if (v !== null && v !== undefined) e.setAttribute(k, v); }
    for (const k of kids) if (k !== null && k !== undefined) e.append(k);
    return e;
  }
  function renderInspector(target) {
    const box = $('#inspector');
    box.textContent = '';
    if (selected === null || !target) {
      box.append(h('p', { class: 'hint' }, 'Clique numa foto, num link ou num item de lista (pergunta, tecido, foto do portfólio…) para ver o que dá para fazer.'));
      return;
    }
    const img = target.closest('img');
    const link = target.closest('a');
    const item = itemOf(target);
    if (img) {
      const alt = h('input', { class: 'inp', type: 'text', value: img.getAttribute('alt') || '' });
      const file = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', hidden: '' });
      file.addEventListener('change', () => { if (file.files[0]) replaceImage(img, file.files[0]); });
      box.append(h('div', { class: 'insp' },
        h('h3', {}, 'Foto'),
        h('button', { type: 'button', class: 'primary sm', on: { click: () => file.click() } }, 'Trocar foto…'), file,
        h('p', { class: 'hint' }, 'A foto nova é cortada no mesmo formato da atual e reduzida no próprio navegador. Use JPG ou PNG.'),
        h('label', { class: 'lbl' }, 'Descrição da foto (para o Google e para quem usa leitor de tela)'), alt,
        h('button', { type: 'button', class: 'sm', on: { click: () => doOp('Descrição de foto alterada', (s) => setAttrSrc(s, idx(img), 'alt', alt.value.trim())) } }, 'Salvar descrição')));
    }
    if (link && !link.closest(LOCKED)) {
      const href = link.getAttribute('href') || '';
      const wa = /^https:\/\/wa\.me\/(\d+)(?:\?text=(.*))?$/.exec(href);
      if (wa) {
        let msg = '';
        try { msg = decodeURIComponent(wa[2] || ''); } catch (e) { msg = wa[2] || ''; }
        const ta = h('textarea', { class: 'inp', rows: '4' }); ta.value = msg;
        box.append(h('div', { class: 'insp' },
          h('h3', {}, 'Botão de WhatsApp'),
          h('label', { class: 'lbl' }, 'Mensagem que já vem escrita para o cliente'), ta,
          h('button', { type: 'button', class: 'sm', on: { click: () => {
            const t = ta.value.trim();
            if (!t) { setStatus('A mensagem não pode ficar vazia.', 'err'); return; }
            doOp('Mensagem de WhatsApp alterada', (s) => setAttrSrc(s, idx(link), 'href', `https://wa.me/${wa[1]}?text=${encodeURIComponent(t)}`));
          } } }, 'Salvar mensagem')));
      } else {
        const inp = h('input', { class: 'inp', type: 'text', value: href });
        box.append(h('div', { class: 'insp' },
          h('h3', {}, 'Link'),
          h('label', { class: 'lbl' }, 'Para onde o link leva (ex.: loja.html, https://…, tel:+55…)'), inp,
          h('button', { type: 'button', class: 'sm', on: { click: () => {
            const v = inp.value.trim();
            if (!/^(https?:\/\/[^\s"<>]+|tel:\+?[\d\s()-]+|mailto:[^\s"<>]+|#[\w-]+|[\w-]+\.html(#[\w-]+)?)$/i.test(v)) { setStatus('Endereço inválido. Use algo como loja.html, https://… ou tel:+55…', 'err'); return; }
            doOp('Link alterado', (s) => setAttrSrc(s, idx(link), 'href', v));
          } } }, 'Salvar link')));
      }
    }
    if (item) {
      const i = idx(item);
      box.append(h('div', { class: 'insp' },
        h('h3', {}, item.__kind),
        h('div', { class: 'row' },
          h('button', { type: 'button', class: 'sm', title: 'Cria uma cópia logo abaixo, para você editar', on: { click: () => doOp('Duplicado: ' + item.__kind, (s) => duplicateSrc(s, i), (toks) => i + countIn(toks, i)) } }, 'Duplicar'),
          h('button', { type: 'button', class: 'sm', on: { click: () => doOp('Movido para cima: ' + item.__kind, (s) => moveSrc(s, i, -1), (toks, s0) => { const sib = siblings(tokenize(s0), i); return sib[sib.indexOf(i) - 1]; }) } }, '↑ Subir'),
          h('button', { type: 'button', class: 'sm', on: { click: () => doOp('Movido para baixo: ' + item.__kind, (s) => moveSrc(s, i, 1), (toks, s0) => { const t0 = tokenize(s0); const sib = siblings(t0, i); const nx = sib[sib.indexOf(i) + 1]; return nx === undefined ? i : i + countIn(t0, nx); }) } }, '↓ Descer'),
          h('button', { type: 'button', class: 'sm danger', on: { click: () => {
            const left = siblings(tokenize(cur.work), i).filter((k) => tokenize(cur.work)[k].tag === tokenize(cur.work)[i].tag).length;
            if (left <= 1 && !confirm('Este é o último item da lista. Remover mesmo assim?')) return;
            if (!confirm('Remover este item? Dá para desfazer antes de publicar.')) return;
            doOp('Removido: ' + item.__kind, (s) => removeSrc(s, i), () => -1);
          } } }, 'Remover')),
        h('p', { class: 'hint' }, 'Para criar um item novo: duplique um parecido e depois troque os textos e a foto.')));
    }
    if (!box.children.length) box.append(h('p', { class: 'hint' }, 'Nada a ajustar aqui além do texto.'));
  }

  /* ---------- título e descrição da página (Google) ---------- */
  function headInfo(doc) {
    const q = (s) => doc.querySelector(s);
    return { title: q('title'), desc: q('meta[name="description"]'), ogt: q('meta[property="og:title"]'), ogd: q('meta[property="og:description"]'), twt: q('meta[name="twitter:title"]'), twd: q('meta[name="twitter:description"]') };
  }
  function renderPageForm(doc) {
    const hi = headInfo(doc);
    $('#pgTitle').value = hi.title ? hi.title.textContent : '';
    $('#pgDesc').value = hi.desc ? hi.desc.getAttribute('content') || '' : '';
    $('#pgBox').hidden = !cur.mapOk || !hi.title;
  }
  function savePageInfo() {
    const t = $('#pgTitle').value.trim(), d = $('#pgDesc').value.trim();
    if (t.length < 10 || t.length > 90) { setStatus('O título precisa ter de 10 a 90 caracteres.', 'err'); return; }
    if (d.length < 50 || d.length > 200) { setStatus('A descrição precisa ter de 50 a 200 caracteres.', 'err'); return; }
    const hi = headInfo(fdoc());
    const oldT = hi.title.textContent, oldD = hi.desc ? hi.desc.getAttribute('content') : '';
    if (t === oldT && d === oldD) { setStatus('Nada mudou no título e na descrição.', ''); return; }
    doOp('Título e descrição da página (Google) alterados', (s) => {
      const toks = tokenize(s);
      const ti = idx(hi.title);
      s = s.slice(0, toks[ti].openEnd) + esc(t) + s.slice(toks[ti].close);
      for (const [el, v, old] of [[hi.desc, d, oldD], [hi.ogt, t, oldT], [hi.twt, t, oldT], [hi.ogd, d, oldD], [hi.twd, d, oldD]]) {
        if (el && (el === hi.desc || el.getAttribute('content') === old)) s = setAttrSrc(s, idx(el), 'content', v);
      }
      return s;
    }, () => selected);
  }

  /* ---------- operações (com desfazer) ---------- */
  function foldText() {
    const ch = changed();
    if (!ch.length) return;
    const toks = tokenize(cur.work);
    const reps = [];
    const caps = [];
    for (const el of ch) {
      const t = toks[idx(el)];
      const html = clean(el);
      reps.push({ s: t.openEnd, e: t.close, html });
      const o = plain(el.__orig), nn = plain(html);
      cur.log.push({ type: 'text', o, n: nn, shared: el.__shared });
      if (el.__shared) cur.shared.push({ tag: el.tagName.toLowerCase(), orig: el.__orig, html });
      if (o.length >= 12 && o !== nn) cur.ld.push([o, nn]);
      const holder = el.classList.contains('cap') && el.closest('[data-cap]');
      if (holder) caps.push([idx(holder), nn]);
      el.__orig = el.innerHTML; el.__origClean = clean(el); el.classList.remove('ed-changed');
    }
    reps.sort((a, b) => b.s - a.s);
    let s = cur.work;
    for (const r of reps) s = s.slice(0, r.s) + r.html + s.slice(r.e);
    for (const [i, v] of caps) s = setAttrSrc(s, i, 'data-cap', v);
    cur.work = s;
  }
  function doOp(label, fn, nextSel) {
    if (busy) return;
    if (!cur.mapOk) { setStatus('Nesta página só dá para editar textos.', 'err'); return; }
    try {
      for (const el of changed()) if (!plain(clean(el))) throw fail('Um texto ficou vazio. Escreva algo ou desfaça antes de continuar.');
      const snap = { work: cur.work, files: { ...cur.files }, dims: { ...cur.dims }, log: cur.log.length, shared: cur.shared.length, ld: cur.ld.length, texts: changed().map((el) => [idx(el), el.innerHTML]) };
      foldText();
      const before = cur.work;
      const out = fn(cur.work);
      if (out === null || out === undefined) { setStatus('Não dá para mover mais nessa direção.', ''); return; }
      tokenize(out);
      snap.afterFold = before;
      cur.undo.push(snap);
      cur.work = out;
      cur.log.push({ type: 'op', label });
      if (nextSel) selected = nextSel(tokenize(out), before);
      if (selected === undefined || selected < 0) selected = null;
      renderPreview();
    } catch (e) { setStatus(human(e), 'err'); }
  }
  function undoLast() {
    const snap = cur.undo.pop();
    if (!snap) return;
    cur.work = snap.work; cur.files = snap.files; cur.dims = snap.dims;
    cur.log.length = snap.log; cur.shared.length = snap.shared; cur.ld.length = snap.ld;
    selected = null;
    pendingTexts = snap.texts;
    renderPreview();
  }

  /* ---------- trocar foto ---------- */
  function natural(url) {
    if (cur.dims[url]) return Promise.resolve(cur.dims[url]);
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight });
      im.onerror = () => rej(fail('Não consegui ler o tamanho da foto atual (' + url + ').'));
      im.src = new URL(url, location.origin + '/').href;
    });
  }
  async function encodeCrop(bmp, W, H) {
    const s = Math.min(1, bmp.width / W, bmp.height / H);
    const w = Math.max(1, Math.round(W * s)), hh = Math.max(1, Math.round(H * s));
    const ratio = W / H;
    let sw = bmp.width, sh = bmp.width / ratio;
    if (sh > bmp.height) { sh = bmp.height; sw = sh * ratio; }
    const sx = (bmp.width - sw) / 2, sy = (bmp.height - sh) / 2;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = hh;
    const cx = cv.getContext('2d');
    cx.imageSmoothingQuality = 'high';
    cx.drawImage(bmp, sx, sy, sw, sh, 0, 0, w, hh);
    const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.84));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    return { w, h: hh, b64: b64(bytes), url: cv.toDataURL('image/jpeg', 0.84) };
  }
  async function replaceImage(img, file) {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setStatus('Use uma foto em JPG, PNG ou WEBP.', 'err'); return; }
    if (file.size > 25 * 1024 * 1024) { setStatus('Foto muito grande (mais de 25 MB).', 'err'); return; }
    setStatus('Preparando a foto…');
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      if (bmp.width < 300 || bmp.height < 300) throw fail('Foto pequena demais. Use uma com pelo menos 300 pixels de cada lado.');
      const id = Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
      const made = new Map();
      const files = {}, dims = {};
      const make = async (url) => {
        const key = url.split('?')[0];
        if (made.has(key)) return made.get(key);
        const d = await natural(url);
        const r = await encodeCrop(bmp, d.w, d.h);
        const path = `img/painel/${id}-${r.w}x${r.h}.jpg`;
        files[path] = r.b64; dims[path] = { w: r.w, h: r.h }; previews[path] = r.url;
        made.set(key, path);
        return path;
      };
      const iImg = idx(img);
      const src = img.getAttribute('src');
      const set = img.getAttribute('srcset');
      const pic = img.parentElement && img.parentElement.tagName === 'PICTURE' ? img.parentElement : null;
      const holder = img.closest('[data-full]');
      const attrs = [];
      const nsrc = await make(src);
      attrs.push([iImg, 'src', nsrc]);
      if (img.hasAttribute('width')) { attrs.push([iImg, 'width', String(dims[nsrc].w)]); attrs.push([iImg, 'height', String(dims[nsrc].h)]); }
      // Monta o srcset novo com a largura real de cada arquivo (sem repetir larguras).
      const newSet = async (val) => {
        const parts = [], seen = new Set();
        for (const part of val.split(',')) {
          const [u, dsc] = part.trim().split(/\s+/);
          const np = await make(u);
          if (dsc && /w$/.test(dsc)) { const w = dims[np].w; if (seen.has(w)) continue; seen.add(w); parts.push(np + ' ' + w + 'w'); }
          else parts.push(np + (dsc ? ' ' + dsc : ''));
        }
        return parts.join(', ');
      };
      if (set) attrs.push([iImg, 'srcset', await newSet(set)]);
      if (pic) for (const so of pic.querySelectorAll('source[srcset]')) attrs.push([idx(so), 'srcset', await newSet(so.getAttribute('srcset'))]);
      if (holder) attrs.push([idx(holder), 'data-full', nsrc]);
      bmp.close && bmp.close();
      doOp('Foto trocada', (s) => {
        for (const [i, n, v] of attrs) s = setAttrSrc(s, i, n, v);
        Object.assign(cur.files, files); Object.assign(cur.dims, dims);
        return s;
      }, () => iImg);
    } catch (e) { setStatus(human(e), 'err'); }
  }

  /* ---------- lista de mudanças ---------- */
  function renderEdits() {
    const list = $('#edits');
    list.textContent = '';
    const ch = changed();
    const total = (cur ? cur.log.length : 0) + ch.length;
    $('#pub').disabled = busy || !total;
    $('#pub').textContent = total ? `Publicar ${total} ${total === 1 ? 'mudança' : 'mudanças'}` : 'Publicar';
    $('#discard').disabled = busy || !total;
    $('#undoBtn').disabled = busy || !(cur && cur.undo.length);
    if (!total) { list.append(h('li', { class: 'empty' }, 'Nenhuma mudança ainda.')); return; }
    if (cur) for (const x of cur.log) {
      if (x.type === 'text') list.append(h('li', {}, h('div', { class: 'before' }, short(x.o)), h('div', { class: 'after' }, short(x.n) || '(vazio)'), x.shared ? h('div', { class: 'shared' }, 'Vale para todas as páginas') : null));
      else list.append(h('li', { class: 'op' }, x.label));
    }
    for (const el of ch) {
      list.append(h('li', {},
        h('div', { class: 'before' }, short(plain(el.__orig))),
        h('div', { class: 'after' }, short(plain(clean(el))) || '(vazio)'),
        el.__shared ? h('div', { class: 'shared' }, 'Vale para todas as páginas') : null,
        h('div', { class: 'row' },
          h('button', { type: 'button', on: { click: () => { el.scrollIntoView({ block: 'center' }); el.focus(); } } }, 'Ver'),
          h('button', { type: 'button', on: { click: () => { el.innerHTML = el.__orig; refresh(el); } } }, 'Desfazer'))));
    }
  }

  async function loadHistory() {
    const box = $('#histBox');
    box.hidden = !(sess && sess.p === 'admin');
    if (box.hidden) { $('#hist').textContent = ''; return; }
    const ul = $('#hist');
    try {
      const commits = await gh(`${R}/commits?sha=${BRANCH}&per_page=10`);
      ul.textContent = '';
      for (const c of commits) {
        const first = c.commit.message.split('\n')[0];
        const m = first.match(/^(.*?) — por (.+)$/);
        const author = (c.commit.author && c.commit.author.name) || (c.author && c.author.login) || '';
        let by = m ? m[2] : (author === 'Claude' ? 'Claude (assistente)' : (author || 'não identificado'));
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = c.html_url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = short(m ? m[1] : first, 80);
        const d = document.createElement('span');
        d.textContent = new Date(c.commit.author.date).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
        const w = document.createElement('span');
        w.className = 'by';
        w.textContent = 'por ' + by;
        li.append(d, a, w);
        ul.append(li);
      }
    } catch (e) { ul.textContent = 'Não consegui ler o histórico.'; }
  }


  /* ---------- publicar ---------- */
  function faqItems(src) {
    const doc = new DOMParser().parseFromString(src, 'text/html');
    return [...doc.querySelectorAll('.faq-list details')].map((d) => {
      const s = d.querySelector('summary');
      const q = s ? s.textContent.replace(/\s+/g, ' ').trim() : '';
      const a = [...d.querySelectorAll('p')].map((p) => p.textContent).join(' ').replace(/\s+/g, ' ').trim();
      return { q, a };
    }).filter((x) => x.q && x.a);
  }
  // Se as perguntas frequentes mudaram, refaz a lista que o Google lê (JSON-LD FAQPage).
  function regenFaq(src, base) {
    const now = faqItems(src);
    if (JSON.stringify(now) === JSON.stringify(faqItems(base))) return { src, n: 0 };
    let n = 0;
    const out = src.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (all, a, body, c) => {
      let j;
      try { j = JSON.parse(body); } catch (e) { return all; }
      if (!j || j['@type'] !== 'FAQPage') return all;
      j.mainEntity = now.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } }));
      n++;
      return a + (body.match(/^\s*/)[0]) + JSON.stringify(j, null, 2) + (body.match(/\s*$/)[0]) + c;
    });
    return { src: out, n };
  }
  async function publish() {
    if (busy || !cur) return;
    for (const el of changed()) if (!plain(clean(el))) { setStatus('Um texto ficou vazio. Escreva algo ou clique em Desfazer.', 'err'); return; }
    foldText();
    const total = cur.log.length;
    renderEdits();
    if (!total) return;
    const label = pageLabel(cur.path);
    if (!confirm(`Publicar ${total} ${total === 1 ? 'mudança' : 'mudanças'} em "${label}"? O site atualiza em 1 a 2 minutos.`)) return;
    busy = true; renderEdits();
    setStatus('Publicando…');
    try {
      const head = await headSha();
      const paths = PAGES.map((p) => p[0]);
      const got = await Promise.all(paths.map((p) => getFile(p, head)));
      const files = {};
      paths.forEach((p, i) => { files[p] = got[i].text; });
      if (got[paths.indexOf(cur.path)].sha !== cur.sha) throw fail('Esta página foi alterada em outro lugar desde que você abriu. Anote as suas mudanças, clique em Recarregar e aplique de novo.');

      // 1) esta página, com todas as mudanças
      const faq = regenFaq(cur.work, cur.base);
      files[cur.path] = faq.src;

      // 2) textos que se repetem em todas as páginas
      for (const x of cur.shared) {
        const re = new RegExp('(<' + x.tag + '\\b[^>]*>)(' + innerRx(x.orig) + ')(</' + x.tag + '>)', 'g');
        for (const p of paths) if (p !== cur.path) files[p] = files[p].replace(re, (m, a, inner, c) => a + x.html + c);
      }
      // 3) dados para o Google com o mesmo texto (ex.: slogan)
      let synced = faq.n;
      for (const [o, n] of cur.ld) for (const p of paths) { const r = syncJsonLd(files[p], o, n); files[p] = r.src; synced += r.n; }

      // 4) conferência
      tokenize(files[cur.path]);
      for (const p of paths) for (const blk of files[p].matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(blk[1]);
      const used = Object.keys(cur.files).filter((p) => files[cur.path].includes(p));

      // 5) versão do site (+1 nas 7 páginas) e histórico
      let max = 0;
      for (const p of paths) { const m = files[p].match(VRE); if (!m) throw fail('Não achei o número da versão no rodapé de ' + p + '.'); max = Math.max(max, +m[1]); }
      const nv = '0.0.' + (max + 1), date = brDate();
      for (const p of paths) files[p] = files[p].replace(VRE, `Versão ${nv} (${date})`);
      const vers = (await getFile('notas/versoes.md', head)).text;
      let entry = `## ${nv} — ${date}\n- **${label} (painel admin):** ${total} ${total === 1 ? 'mudança feita' : 'mudanças feitas'} ${editorLabel()} no navegador:\n`;
      for (const x of cur.log) {
        if (x.type === 'text') { const [o, n] = diffPair(x.o, x.n); entry += `  - "${o}" → "${n}"${x.shared ? ' (todas as páginas)' : ''}\n`; }
        else entry += `  - ${x.label}\n`;
      }
      if (used.length) entry += `- ${used.length} ${used.length === 1 ? 'arquivo de foto novo' : 'arquivos de foto novos'} em img/painel/.\n`;
      if (synced) entry += '- Os dados para o Google (JSON-LD) foram atualizados junto.\n';
      const at = vers.indexOf('\n## 0.0.');
      files['notas/versoes.md'] = at < 0 ? vers + '\n' + entry : vers.slice(0, at + 1) + entry + '\n' + vers.slice(at + 1);

      // 6) um único commit com tudo (fotos incluídas)
      const treeItems = Object.entries(files).map(([path, content]) => ({ path, mode: '100644', type: 'blob', content }));
      for (const p of used) {
        setStatus('Enviando fotos…');
        const blob = await gh(`${R}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: cur.files[p], encoding: 'base64' }) });
        treeItems.push({ path: p, mode: '100644', type: 'blob', sha: blob.sha });
      }
      const base = await gh(`${R}/git/commits/${head}`);
      const tree = await gh(`${R}/git/trees`, { method: 'POST', body: JSON.stringify({ base_tree: base.tree.sha, tree: treeItems }) });
      const commit = await gh(`${R}/git/commits`, { method: 'POST', body: JSON.stringify({ message: `Painel admin: ${total} ${total === 1 ? 'mudança' : 'mudanças'} em ${label} (versão ${nv})${editorName() ? ' — por ' + editorName() : ''}`, tree: tree.sha, parents: [head] }) });
      await gh(`${R}/git/refs/heads/${BRANCH}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha, force: false }) });

      busy = false;
      afterLoad = `Publicado! Versão ${nv}. O site atualiza em 1 a 2 minutos.`;
      await loadPage(cur.path, commit.sha);
      loadHistory();
    } catch (e) {
      busy = false;
      renderEdits();
      setStatus(human(e), 'err');
    }
  }

  /* ---------- eventos ---------- */
  const sel = $('#page');
  for (const [p, l] of PAGES) { const o = document.createElement('option'); o.value = p; o.textContent = l; sel.append(o); }
  const m = new Date().getMonth(), d = new Date().getDate();
  $('#festas').checked = m === 11 || (m === 0 && d <= 6);

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#loginBtn');
    btn.disabled = true;
    $('#loginMsg').textContent = 'Conferindo…';
    try {
      const pw = $('#passInput').value;
      $('#passInput').value = '';
      await login($('#userInput').value, pw, $('#remember').checked);
      $('#loginMsg').textContent = '';
    } catch (err) { clearSess(); $('#loginMsg').textContent = human(err); }
    finally { btn.disabled = false; }
  });
  $('#showSetup').addEventListener('click', () => { $('#login').hidden = true; $('#setup').hidden = false; });
  $('#backLogin').addEventListener('click', () => showLogin());
  $('#setupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#setupBtn');
    btn.disabled = true;
    $('#setupMsg').textContent = 'Configurando… isso leva alguns segundos.';
    try {
      await setupPanel($('#suToken').value, $('#suName').value, $('#suUser').value, $('#suPass').value, $('#suPass2').value);
      ['#suToken', '#suPass', '#suPass2'].forEach((s) => { $(s).value = ''; });
      $('#setupMsg').textContent = '';
    } catch (err) { token = ''; sess = null; $('#setupMsg').textContent = human(err); }
    finally { btn.disabled = false; }
  });

  $('#usersBtn').addEventListener('click', () => openUsers());
  $('#udClose').addEventListener('click', () => $('#usersDlg').close());
  $('#genPass').addEventListener('click', () => { $('#adPass').type = 'text'; $('#adPass').value = genPass(); });
  $('#addForm').addEventListener('submit', (e) => {
    e.preventDefault();
    guard(async () => {
      const u = normUser($('#adUser').value); checkUser(u);
      const pw = $('#adPass').value; checkPass(pw, undefined, u);
      const nome = safeName($('#adName').value) || u;
      const papel = $('#adRole').value === 'admin' ? 'admin' : 'editor';
      const rec = await wrapFor(u, nome, papel, pw, unb64(sess.k));
      await saveContas((d) => {
        if (d.usuarios.some((y) => y.usuario === u)) throw fail('Já existe alguém com esse usuário.');
        d.usuarios.push(rec); return d;
      }, `Painel: adiciona o acesso de ${nome}`);
      udMsg(`Pronto! Passe para ${nome}: endereço do painel, usuário "${u}" e a senha que você definiu. Peça para trocar a senha no primeiro acesso, se quiser.`, 'ok');
      $('#addForm').reset(); $('#adPass').type = 'password';
      renderUsers();
    });
  });
  $('#pwForm').addEventListener('submit', (e) => {
    e.preventDefault();
    guard(async () => {
      const pw = $('#npPass').value; checkPass(pw, $('#npPass2').value, sess.u);
      await saveContas(async (d) => {
        const i = d.usuarios.findIndex((y) => y.usuario === sess.u);
        if (i < 0) throw fail('O seu usuário não existe mais.');
        const old = d.usuarios[i];
        d.usuarios[i] = await wrapFor(old.usuario, old.nome, old.papel, pw, unb64(sess.k));
        return d;
      }, `Painel: ${safeName(sess.n || sess.u)} trocou a própria senha`);
      $('#pwForm').reset();
      udMsg('Senha trocada. Use a nova senha no próximo acesso.', 'ok');
    });
  });
  $('#tokForm').addEventListener('submit', (e) => {
    e.preventDefault();
    guard(async () => {
      const tok = $('#rtToken').value.trim(); checkToken(tok);
      const prev = token;
      token = tok;
      try {
        await gh(R);
        await saveContas(async (d) => { d.chave = await sealToken(unb64(sess.k), tok); return d; }, 'Painel: renova a chave do GitHub');
      } catch (err) { token = prev; throw err; }
      sess.t = tok; saveSess();
      $('#tokForm').reset();
      udMsg('Chave do GitHub renovada. Ninguém precisa trocar de senha.', 'ok');
      if (!cur) { await loadPage($('#page').value || 'index.html'); loadHistory(); }
    });
  });
  $('#resetForm').addEventListener('submit', (e) => {
    e.preventDefault();
    guard(async () => {
      const tok = $('#rsToken').value.trim(); checkToken(tok);
      const pw = $('#rsPass').value;
      const c = await readContas();
      const me = c.data.usuarios.find((y) => y.usuario === sess.u);
      try { await unseal(await pwKey(pw, unb64(me.sal), me.iter), me); } catch (err) { throw fail('A sua senha atual está incorreta.'); }
      if (!confirm('Isto troca a chave-mestra e remove o acesso de todas as outras pessoas. Depois você cadastra de novo quem deve continuar, com senhas novas. Continuar?')) return;
      const prev = token;
      token = tok;
      try { await gh(R); } catch (err) { token = prev; throw err; }
      const kRaw = rand(32);
      const meNew = await wrapFor(me.usuario, me.nome, 'admin', pw, kRaw);
      const chave = await sealToken(kRaw, tok);
      await saveContas((d) => { d.chave = chave; d.usuarios = [meNew]; return d; }, 'Painel: renova a segurança (nova chave-mestra)');
      sess = { t: tok, k: b64(kRaw), u: me.usuario, n: me.nome, p: 'admin' }; saveSess();
      $('#resetForm').reset();
      udMsg('Segurança renovada. Só você tem acesso agora. Apague a chave antiga no GitHub (Settings → Developer settings) e cadastre de novo quem deve continuar.', 'ok');
      renderUsers();
    });
  });
  sel.addEventListener('change', async () => {
    const want = sel.value;
    if (dirty() && !confirm('Há mudanças não publicadas nesta página. Trocar de página e descartar?')) { sel.value = cur.path; return; }
    try { await loadPage(want); } catch (e) { setStatus(human(e), 'err'); }
  });
  $('#festas').addEventListener('change', () => {
    const doc = $('#frame').contentDocument;
    if (doc && doc.documentElement) doc.documentElement.classList.toggle('festas', $('#festas').checked);
  });
  document.querySelectorAll('[data-device]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('[data-device]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $('#stage').classList.toggle('mobile', b.dataset.device === 'mobile');
  }));
  $('#pub').addEventListener('click', publish);
  $('#discard').addEventListener('click', () => {
    if (!confirm('Descartar todas as mudanças desta página?')) return;
    cur = newState(cur.path, cur.base, cur.sha, cur.commit);
    selected = null;
    renderPreview();
  });
  $('#undoBtn').addEventListener('click', undoLast);
  $('#pgSave').addEventListener('click', savePageInfo);
  $('#reload').addEventListener('click', async () => {
    if (dirty() && !confirm('Recarregar descarta as mudanças não publicadas. Continuar?')) return;
    try { await loadPage(cur ? cur.path : 'index.html'); loadHistory(); } catch (e) { setStatus(human(e), 'err'); }
  });
  $('#logout').addEventListener('click', logout);
  window.addEventListener('beforeunload', (e) => { if (dirty()) { e.preventDefault(); e.returnValue = ''; } });

  boot();
})();
