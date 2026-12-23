/* Vittalle Speciale */
{
  document.documentElement.classList.add('js');
  const WA = '5521972672477';
  // Cada mensagem diz de qual página o cliente veio, para o Mec saber a origem do contato.
  const PAGE = document.body.dataset.page || 'site';
  const tag = (msg) => msg + '\n\n(Enviada pelo site, página ' + PAGE + ')';
  const wa = (msg) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(tag(msg));

  const $id = (i) => document.getElementById(i);
  // Vitrine da inicial: filtros (o conteúdo fica no HTML, para o Google e para o painel de edição)
  if ($id('filters')) $id('filters').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    document.querySelectorAll('#filters button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('#grid .item').forEach((it) => { it.hidden = b.dataset.k !== 'Todos' && it.dataset.k !== b.dataset.k; });
  });

  document.querySelectorAll('[data-wa]').forEach((a) => { a.href = wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

  const top = document.getElementById('top');
  const hasHero = !!document.querySelector('.hero');
  const onScroll = () => top.classList.toggle('solid', !hasHero || scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();


  /* menu do celular */
  const mb = document.getElementById('menuBtn');
  if (mb) {
    const set = (on) => { top.classList.toggle('open', on); mb.setAttribute('aria-expanded', String(on)); mb.textContent = on ? 'Fechar' : 'Menu'; };
    mb.addEventListener('click', () => set(!top.classList.contains('open')));
    document.getElementById('menu').addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('open')) { set(false); mb.focus(); } });
  }

  /* perguntas: um link direto (ex.: processo.html#tamanhos) abre a resposta */
  const openHash = () => {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    const el = id && document.getElementById(id);
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView({ block: 'start' }); }
  };
  addEventListener('hashchange', openHash);
  openHash();


  /* régua do lado esquerdo: acompanha a altura da página, com números a cada 100 px (como centímetros)
     e uma marca que mostra quanto da página já foi "medido" */
  const ruler = document.createElement('div');
  ruler.className = 'ruler';
  ruler.setAttribute('aria-hidden', 'true');
  const mark = document.createElement('div');
  mark.className = 'ruler-mark'; mark.setAttribute('aria-hidden', 'true'); mark.innerHTML = '<span></span>';
  document.body.prepend(ruler, mark);
  document.body.classList.add('has-ruler');
  const drawRuler = () => {
    const h = document.documentElement.scrollHeight;
    ruler.style.height = h + 'px';
    let html = '';
    for (let y = 100; y < h; y += 100) html += `<i style="top:${y}px">${y / 10}</i>`;
    ruler.innerHTML = html;
  };
  const moveMark = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    const p = h > 0 ? scrollY / h : 0;
    const y = 140 + p * (innerHeight - 190);
    mark.style.top = y + 'px';
    mark.firstChild.textContent = Math.round((scrollY + y) / 10) + ' cm';
  };
  drawRuler(); moveMark();
  addEventListener('resize', () => { drawRuler(); moveMark(); });
  addEventListener('load', () => { drawRuler(); moveMark(); });
  addEventListener('scroll', moveMark, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(() => drawRuler()).observe(document.body);

  const reveal = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; reveal.observe(el); });

  /* ---------- atendimento pelo WhatsApp ----------
     O botão flutuante abre um painel curto: a pessoa escolhe o assunto, coloca nome e data
     (se quiser) e já vê a mensagem pronta antes de abrir o WhatsApp. */
  const HOURS = { 0: [13, 21] };            // domingo; os outros dias: 10h às 22h
  const hoursOf = (d) => HOURS[d] || [10, 22];
  function storeStatus() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const h = +get('hour') + (+get('minute')) / 60;
    const [o, c] = hoursOf(day);
    if (h >= o && h < c) return { open: true, text: `Loja aberta agora, até as ${c}h` };
    if (h < o) return { open: false, text: `A loja abre hoje às ${o}h. Pode mandar a mensagem: a gente responde no horário.` };
    const [o2] = hoursOf((day + 1) % 7);
    return { open: false, text: `A loja já fechou e abre amanhã às ${o2}h. Pode mandar a mensagem: a gente responde no horário.` };
  }
  const TOPICS = [
    ['prova', 'Agendar uma prova', 'gostaria de agendar uma prova.', false],
    ['casamento', 'Terno para casamento', 'vou a um casamento e gostaria de ver opções de terno.', true],
    ['formatura', 'Formatura', 'tenho uma formatura e gostaria de ver opções de terno.', true],
    ['trabalho', 'Ternos para o trabalho', 'gostaria de ver opções de ternos para o trabalho.', false],
    ['grupo', 'Trajes para um grupo', 'gostaria de organizar trajes para um grupo (padrinhos ou amigos) que vai ao mesmo evento.', true],
    ['peca', 'Consultar uma peça', 'vi uma peça no site e gostaria de consultar a disponibilidade.', false],
    ['ajuste', 'Ajustar uma peça minha', 'gostaria de ajustar uma peça que já tenho.', false],
    ['outro', 'Outro assunto', 'gostaria de tirar uma dúvida.', false]
  ];
  // na edição de festas (1º/12 a 6/01) entra o assunto de Natal e Réveillon
  if (document.documentElement.classList.contains('festas')) TOPICS.splice(1, 0, ['festas', 'Natal e Réveillon', 'gostaria de uma peça para as festas de fim de ano.', true]);
  const fl = document.querySelector('.wa-float');
  const panel = document.createElement('div');
  panel.className = 'wa-panel';
  panel.id = 'waPanel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-labelledby', 'waT');
  panel.innerHTML = `
    <div class="wa-head"><div><h2 id="waT">Fale com um alfaiate</h2><p class="wa-status" id="waStatus"></p><p class="wa-hours">Seg. a sáb. 10h–22h · Dom. e feriados 13h–21h</p></div><button type="button" class="wa-x" id="waX" aria-label="Fechar">×</button></div>
    <p class="wa-q">Sobre o que você quer falar?</p>
    <div class="wa-topics" id="waTopics">${TOPICS.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
    <div class="wa-fields">
      <label><span class="lt">Seu nome <i>(opcional)</i></span><input id="waName" type="text" autocomplete="given-name" maxlength="40"></label>
      <label id="waDateL" hidden><span class="lt">Data do evento <i>(opcional)</i></span><input id="waDate" type="date"></label>
    </div>
    <label class="wa-msg">Mensagem que vai no WhatsApp<textarea id="waMsg" rows="4"></textarea></label>
    <a class="btn gold wa-go" id="waGo" target="_blank" rel="noopener">Abrir no WhatsApp</a>
    <p class="wa-num">ou ligue / chame no (21) 97267-2477</p>`;
  document.body.append(panel);
  const $p = (id) => document.getElementById(id);
  let topic = 'prova', edited = false;
  const fmtDate = (v) => { const [y, m, d] = v.split('-'); return d + '/' + m + '/' + y; };
  function compose() {
    const t = TOPICS.find((x) => x[0] === topic);
    const name = $p('waName').value.trim().replace(/[<>]/g, '');
    let m = 'Olá! ' + (name ? 'Meu nome é ' + name + '. ' : '') + 'Conheci a Vittalle pelo site e ' + t[2];
    const dv = $p('waDate').value;
    if (t[3] && dv) m += ' A data do evento é ' + fmtDate(dv) + '.';
    return m;
  }
  function render() {
    TOPICS.forEach(([k]) => { const b = panel.querySelector(`[data-k="${k}"]`); b.setAttribute('aria-pressed', String(k === topic)); });
    $p('waDateL').hidden = !TOPICS.find((x) => x[0] === topic)[3];
    if (!edited) $p('waMsg').value = compose();
    $p('waGo').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(tag($p('waMsg').value.trim() || compose()));
  }
  // Assunto inicial conforme o que a pessoa está vendo.
  function guessTopic() {
    if (PAGE === 'Portfólio') return 'peca';
    const inView = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4; };
    for (const el of document.querySelectorAll('section[data-topic]')) if (inView(el)) return el.dataset.topic;
    return document.body.dataset.topic || 'prova';
  }
  function openPanel() {
    topic = guessTopic(); edited = false;
    const st = storeStatus();
    $p('waStatus').textContent = st.text;
    $p('waStatus').classList.toggle('open', st.open);
    render();
    panel.hidden = false; fl.classList.add('on'); fl.setAttribute('aria-expanded', 'true');
    panel.querySelector('[aria-pressed="true"]').focus();
  }
  function closePanel() { panel.hidden = true; fl.classList.remove('on'); fl.setAttribute('aria-expanded', 'false'); fl.focus(); }
  fl.setAttribute('role', 'button');
  fl.setAttribute('aria-controls', 'waPanel');
  fl.setAttribute('aria-expanded', 'false');
  fl.addEventListener('click', (e) => { e.preventDefault(); if (panel.hidden) openPanel(); else closePanel(); });
  $p('waX').addEventListener('click', closePanel);
  $p('waTopics').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; topic = b.dataset.k; edited = false; render(); });
  $p('waName').addEventListener('input', render);
  $p('waDate').addEventListener('input', render);
  $p('waMsg').addEventListener('input', () => { edited = true; render(); });
  $p('waGo').addEventListener('click', () => setTimeout(closePanel, 300));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
  document.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target) && !fl.contains(e.target)) closePanel(); });

  // Aviso suave no botão, uma vez, com o status da loja.
  const tip = fl.querySelector('.wa-tip');
  const st0 = storeStatus();
  if (tip) tip.textContent = st0.open ? 'Loja aberta · fale com um alfaiate' : 'Deixe sua mensagem';
  setTimeout(() => { if (panel.hidden) { fl.classList.add('show'); setTimeout(() => fl.classList.remove('show'), 5000); } }, 2500);
}
