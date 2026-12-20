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
    ['index.html', 'Início'], ['servicos.html', 'Serviços'], ['processo.html', 'Processo'],
    ['tecidos.html', 'Catálogo'], ['portfolio.html', 'Portfólio'], ['loja.html', 'Loja'],
    ['404.html', 'Página de erro (404)']
  ];
  const SK = 'vittalle-painel-sessao';          // sessão de quem entrou (neste navegador)
  const OLD_TK = 'vittalle-admin-token';          // chave guardada pela versão antiga do painel
  const CONTAS = 'vtsadm10-contas.json';          // contas de acesso (chaves cifradas)
  const ITER = 600000;                            // custo do PBKDF2: deixa cada tentativa de senha lenta
  const SEL = 'h1,h2,h3,h4,p,li,summary,figcaption,a,span,div,strong,em,b,dt,dd,td,th,button,label,small';
  const EXCL = 'header, nav, .foot-nav, .site-version, .tape-rail, .skip-link, .wa-float, .lightbox, .pick-bar, .sr-only, svg, [aria-hidden="true"], script, style, noscript';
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
  function elementRx(el) {
    const tag = el.tagName.toLowerCase();
    return new RegExp('(<' + tag + '\\b[^>]*>)(' + innerRx(el.__orig) + ')(</' + tag + '>)', 'g');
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
    if (changed().length && !confirm('Há edições não publicadas. Sair mesmo assim?')) return;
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

  async function loadPage(path, ref) {
    setStatus('Carregando ' + pageLabel(path) + '…');
    const commit = ref || await headSha();
    const f = await getFile(path, commit);
    cur = { path, text: f.text, sha: f.sha, commit };
    $('#page').value = path;
    renderPreview();
  }
  function renderPreview() {
    const doc = new DOMParser().parseFromString(cur.text, 'text/html');
    doc.querySelectorAll('script, meta[http-equiv], base').forEach((n) => n.remove());
    const base = doc.createElement('base');
    base.href = location.origin + '/';
    doc.head.prepend(base);
    if ($('#festas').checked) doc.documentElement.classList.add('festas');
    const st = doc.createElement('style');
    st.textContent = EDITOR_CSS;
    doc.head.append(st);
    const frame = $('#frame');
    frame.onload = () => { if (frame.srcdoc) setupFrame(frame.contentDocument); };
    frame.srcdoc = '<!DOCTYPE html>\n' + doc.documentElement.outerHTML;
  }
  function leafish(el) {
    if (!el.textContent.trim()) return false;
    for (const c of el.querySelectorAll('*')) if (!INLINE.has(c.tagName)) return false;
    return true;
  }
  function setupFrame(doc) {
    editables = [];
    const counts = new Map();
    const all = [...doc.querySelectorAll('*')];
    for (const el of all) {
      const k = el.tagName + '\u0000' + el.innerHTML;
      const n = counts.get(k) || 0;
      el.__ord = n;
      el.__key = k;
      counts.set(k, n + 1);
    }
    for (const el of doc.body.querySelectorAll(SEL)) {
      if (el.closest('[data-ed]') || el.closest(EXCL) || !leafish(el)) continue;
      el.__orig = el.innerHTML;
      el.__origClean = clean(el);
      el.__total = counts.get(el.__key);
      el.__shared = !!el.closest(SHARED);
      editables.push(el);
    }
    editables.forEach((el, i) => {
      el.dataset.ed = String(i);
      el.contentEditable = 'true';
      el.spellcheck = true;
      if (el.__shared) { el.classList.add('ed-shared'); el.title = 'Este texto se repete em todas as páginas: a mudança vale para todas.'; }
    });
    doc.querySelectorAll('details').forEach((d) => { d.open = true; });

    doc.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('a, summary, button, label')) e.preventDefault(); }, true);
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
    renderEdits();
    if (afterLoad) { setStatus(afterLoad, 'ok'); afterLoad = null; }
    else setStatus(pageLabel(cur.path) + ': ' + editables.length + ' textos editáveis. Clique num texto para mudar.', 'ok');
  }
  function refresh(el) {
    el.classList.toggle('ed-changed', clean(el) !== el.__origClean);
    renderEdits();
  }
  function renderEdits() {
    const list = $('#edits');
    list.textContent = '';
    const ch = changed();
    $('#pub').disabled = busy || !ch.length;
    $('#pub').textContent = ch.length ? `Publicar ${ch.length} ${ch.length === 1 ? 'edição' : 'edições'}` : 'Publicar';
    $('#discard').disabled = busy || !ch.length;
    if (!ch.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'Nenhuma edição ainda.';
      list.append(li);
      return;
    }
    for (const el of ch) {
      const li = document.createElement('li');
      const b = document.createElement('div'); b.className = 'before'; b.textContent = short(plain(el.__orig));
      const a = document.createElement('div'); a.className = 'after'; a.textContent = short(plain(clean(el))) || '(vazio)';
      li.append(b, a);
      if (el.__shared) { const s = document.createElement('div'); s.className = 'shared'; s.textContent = 'Vale para todas as páginas'; li.append(s); }
      const row = document.createElement('div'); row.className = 'row';
      const see = document.createElement('button'); see.type = 'button'; see.textContent = 'Ver';
      see.onclick = () => { el.scrollIntoView({ block: 'center' }); el.focus(); };
      const undo = document.createElement('button'); undo.type = 'button'; undo.textContent = 'Desfazer';
      undo.onclick = () => { el.innerHTML = el.__orig; refresh(el); };
      row.append(see, undo);
      li.append(row);
      list.append(li);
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
  async function publish() {
    const ch = changed();
    if (!ch.length || busy) return;
    for (const el of ch) if (!plain(clean(el))) { setStatus('Um texto ficou vazio. Escreva algo ou clique em Desfazer.', 'err'); return; }
    const label = pageLabel(cur.path);
    if (!confirm(`Publicar ${ch.length} ${ch.length === 1 ? 'edição' : 'edições'} em "${label}"? O site atualiza em 1 a 2 minutos.`)) return;
    busy = true; renderEdits();
    setStatus('Publicando…');
    try {
      const head = await headSha();
      const paths = PAGES.map((p) => p[0]);
      const got = await Promise.all(paths.map((p) => getFile(p, head)));
      const files = {};
      paths.forEach((p, i) => { files[p] = got[i].text; });
      if (got[paths.indexOf(cur.path)].sha !== cur.sha) throw fail('Esta página foi alterada em outro lugar desde que você abriu. Suas edições continuam na tela: anote os textos, clique em Recarregar e aplique de novo.');

      // 1) textos desta página
      const reps = [];
      for (const el of ch.filter((x) => !x.__shared)) {
        const ms = [...files[cur.path].matchAll(elementRx(el))];
        if (ms.length !== el.__total) throw fail(`Não consegui localizar com segurança o texto "${short(plain(el.__orig), 50)}" no arquivo. Nada foi publicado. Peça esta mudança ao Claude.`);
        const m = ms[el.__ord];
        const start = m.index + m[1].length;
        reps.push({ start, end: start + m[2].length, html: clean(el) });
      }
      reps.sort((a, b) => b.start - a.start);
      for (let i = 1; i < reps.length; i++) if (reps[i].end > reps[i - 1].start) throw fail('Duas edições se sobrepõem. Publique uma de cada vez.');
      let src = files[cur.path];
      for (const r of reps) src = src.slice(0, r.start) + r.html + src.slice(r.end);
      files[cur.path] = src;

      // 2) textos que se repetem em todas as páginas
      for (const el of ch.filter((x) => x.__shared)) {
        const html = clean(el);
        let found = 0;
        for (const p of paths) {
          files[p] = files[p].replace(elementRx(el), (m, a, inner, c) => { found++; return a + html + c; });
        }
        if (!files[cur.path].includes(html)) throw fail(`Não consegui localizar com segurança o texto "${short(plain(el.__orig), 50)}". Nada foi publicado. Peça esta mudança ao Claude.`);
        if (!found) throw fail('Texto repetido não encontrado.');
      }

      // 3) dados para o Google (perguntas frequentes e outros textos longos iguais)
      let synced = 0;
      for (const el of ch) {
        const o = plain(el.__orig), n = plain(clean(el));
        if (o.length < 12 || o === n) continue;
        for (const p of paths) { const r = syncJsonLd(files[p], o, n); files[p] = r.src; synced += r.n; }
      }

      // 4) conferência: cada texto novo aparece na página
      const txt = plain(new DOMParser().parseFromString(files[cur.path], 'text/html').body.innerHTML);
      for (const el of ch) if (!txt.includes(plain(clean(el)))) throw fail('A conferência final falhou. Nada foi publicado. Peça esta mudança ao Claude.');

      // 5) versão do site (+1 nas 7 páginas) e histórico
      let max = 0;
      for (const p of paths) { const m = files[p].match(VRE); if (!m) throw fail('Não achei o número da versão no rodapé de ' + p + '.'); max = Math.max(max, +m[1]); }
      const nv = '0.0.' + (max + 1), date = brDate();
      for (const p of paths) files[p] = files[p].replace(VRE, `Versão ${nv} (${date})`);
      const vers = (await getFile('notas/versoes.md', head)).text;
      let entry = `## ${nv} — ${date}\n- **${label} (painel admin):** ${ch.length} ${ch.length === 1 ? 'texto editado' : 'textos editados'} ${editorLabel()} no navegador:\n`;
      for (const el of ch) { const [o, n] = diffPair(plain(el.__orig), plain(clean(el))); entry += `  - "${o}" → "${n}"${el.__shared ? ' (todas as páginas)' : ''}\n`; }
      if (synced) entry += '- Os dados para o Google (JSON-LD) foram atualizados junto.\n';
      const at = vers.indexOf('\n## 0.0.');
      files['notas/versoes.md'] = at < 0 ? vers + '\n' + entry : vers.slice(0, at + 1) + entry + '\n' + vers.slice(at + 1);

      // 6) um único commit com tudo
      const base = await gh(`${R}/git/commits/${head}`);
      const tree = await gh(`${R}/git/trees`, { method: 'POST', body: JSON.stringify({ base_tree: base.tree.sha, tree: Object.entries(files).map(([path, content]) => ({ path, mode: '100644', type: 'blob', content })) }) });
      const commit = await gh(`${R}/git/commits`, { method: 'POST', body: JSON.stringify({ message: `Painel admin: ${ch.length} ${ch.length === 1 ? 'texto editado' : 'textos editados'} em ${label} (versão ${nv})${editorName() ? ' — por ' + editorName() : ''}`, tree: tree.sha, parents: [head] }) });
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
    if (changed().length && !confirm('Há edições não publicadas nesta página. Trocar de página e descartar?')) { sel.value = cur.path; return; }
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
    if (!confirm('Descartar todas as edições desta página?')) return;
    for (const el of changed()) { el.innerHTML = el.__orig; el.classList.remove('ed-changed'); }
    renderEdits();
  });
  $('#reload').addEventListener('click', async () => {
    if (changed().length && !confirm('Recarregar descarta as edições não publicadas. Continuar?')) return;
    try { await loadPage(cur ? cur.path : 'index.html'); loadHistory(); } catch (e) { setStatus(human(e), 'err'); }
  });
  $('#logout').addEventListener('click', logout);
  window.addEventListener('beforeunload', (e) => { if (changed().length) { e.preventDefault(); e.returnValue = ''; } });

  boot();
})();
