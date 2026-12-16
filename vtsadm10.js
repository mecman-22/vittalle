/* Painel de edição da Vittalle Speciale.
   Edita os textos das páginas direto no navegador e publica no GitHub
   (repositório mecman-22/vittalle, branch main), que o GitHub Pages põe no ar.
   A chave de acesso fica só no navegador de quem entrou; nunca vai para o código. */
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
  const TK = 'vittalle-admin-token';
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
  let token = sessionStorage.getItem(TK) || localStorage.getItem(TK) || '';
  let cur = null;          // { path, text, sha, commit }
  let editables = [];
  let busy = false;
  let who = null;          // { login, name } de quem entrou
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
    if (s === 401) return 'O GitHub recusou a chave de acesso (ela pode ter expirado ou estar errada). Clique em Sair e entre com uma chave nova.';
    if (s === 403) return 'O GitHub recusou a ação. A chave precisa ter a permissão "Contents: Read and write" no repositório vittalle. Detalhe: ' + e.message;
    if (s === 404) return 'O GitHub não deixou esta chave ver o repositório mecman-22/vittalle. Se você é o dono, confira se marcou o repositório ao criar a chave. Se você é colaborador, aceite o convite do Mec e use a chave clássica (veja "É colaborador?" acima).';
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
  function editorLabel() {
    if (!who || !who.login) return 'por uma conta não identificada';
    if (who.login.toLowerCase() === OWNER) return 'pelo Mec';
    const login = safeName(who.login), name = safeName(who.name);
    return name && name !== login ? `por ${name} (@${login})` : `por @${login}`;
  }

  /* ---------- interface ---------- */
  function setStatus(msg, kind = '') {
    const s = $('#status');
    s.textContent = msg;
    s.className = 'status ' + kind;
  }
  function pageLabel(path) { return (PAGES.find((p) => p[0] === path) || [path, path])[1]; }
  function changed() { return editables.filter((el) => el.classList.contains('ed-changed')); }

  function showLogin(msg) {
    $('#app').hidden = true;
    $('#login').hidden = false;
    $('#loginMsg').textContent = msg || '';
  }
  async function enter(t, remember) {
    token = t.trim();
    if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(token)) throw fail('Essa não parece uma chave do GitHub. Ela começa com "github_pat_" ou com "ghp_".');
    const r = await gh(R);
    if (r.permissions && r.permissions.push === false) throw fail('Essa conta do GitHub não tem permissão para alterar o site. Peça ao Mec para convidar você como colaborador.');
    try {
      const u = await gh('/user');
      who = { login: String(u.login || ''), name: String(u.name || '') };
    } catch (e) { who = null; }
    $('#who').textContent = who ? 'Conectado como ' + (who.name || who.login) : '';
    sessionStorage.setItem(TK, token);
    if (remember) localStorage.setItem(TK, token); else localStorage.removeItem(TK);
    $('#login').hidden = true;
    $('#app').hidden = false;
    $('#tokenInput').value = '';
    await loadPage($('#page').value || 'index.html');
    loadHistory();
  }
  function logout() {
    if (changed().length && !confirm('Há edições não publicadas. Sair mesmo assim?')) return;
    sessionStorage.removeItem(TK);
    localStorage.removeItem(TK);
    token = '';
    who = null;
    editables = [];
    $('#frame').srcdoc = '';
    showLogin('Você saiu do painel.');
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
    const ul = $('#hist');
    try {
      const commits = await gh(`${R}/commits?sha=${BRANCH}&per_page=6`);
      ul.textContent = '';
      for (const c of commits) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = c.html_url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.textContent = short(c.commit.message.split('\n')[0], 80);
        const d = document.createElement('span');
        d.textContent = new Date(c.commit.author.date).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
        li.append(d, a);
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
      const commit = await gh(`${R}/git/commits`, { method: 'POST', body: JSON.stringify({ message: `Painel admin: ${ch.length} ${ch.length === 1 ? 'texto editado' : 'textos editados'} em ${label} (versão ${nv})${who ? ' — por @' + safeName(who.login) : ''}`, tree: tree.sha, parents: [head] }) });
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
    $('#loginMsg').textContent = 'Conferindo a chave…';
    try { await enter($('#tokenInput').value, $('#remember').checked); }
    catch (err) { token = ''; $('#loginMsg').textContent = human(err); }
    finally { btn.disabled = false; }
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

  if (token) {
    enter(token, !!localStorage.getItem(TK)).catch((e) => { sessionStorage.removeItem(TK); localStorage.removeItem(TK); token = ''; showLogin(human(e)); });
  } else showLogin();
})();
