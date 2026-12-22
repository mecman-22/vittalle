/* Vittalle Speciale — nova versão (prévia) */
{
  document.documentElement.classList.add('js');
  const WA = '5521972672477';
  // Cada mensagem diz de qual página o cliente veio, para o Mec saber a origem do contato.
  const PAGE = document.body.dataset.page || 'site';
  const tag = (msg) => msg + '\n\n(Enviada pelo site, página ' + PAGE + ')';
  const wa = (msg) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(tag(msg));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pic = (name, alt, sizes) => `<img src="img/${name}-800.webp" srcset="img/${name}-800.webp 800w, img/${name}-1600.webp 1600w" sizes="${sizes}" alt="${esc(alt)}" loading="lazy">`;

  const cats = [
    ['cat-ternos', 'Ternos e Blazers', 'Corte estruturado sob medida, para o grande dia e para o dia a dia.', 'Terno cinza risca de giz trespassado, em biblioteca', 'gostaria de conhecer os modelos de ternos e blazers.'],
    ['cat-esporte', 'Esporte Fino', 'Peças versáteis que vão do escritório ao compromisso social.', 'Conjunto xadrez claro com colete, em sofá de veludo', 'gostaria de conhecer as peças de esporte fino.'],
    ['cat-acessorios', 'Acessórios', 'Cintos, lenços e os detalhes que fecham o conjunto.', 'Cintos de couro expostos na loja Vittalle', 'gostaria de conhecer os acessórios.'],
    ['cat-calcados', 'Calçados', 'Sapatos para acompanhar o caimento do seu terno.', 'Sapatos e malhas em exposição na loja Vittalle', 'gostaria de conhecer os calçados.']
  ];
  const $id = (i) => document.getElementById(i);
  if ($id('cats')) $id('cats').innerHTML = cats.map(([img, t, d, alt, m]) =>
    `<a class="cat rv" data-wa="Olá! Conheci a Vittalle pelo site e ${esc(m)}">${pic(img, alt, '(max-width:520px) 100vw, (max-width:900px) 50vw, 25vw')}<div><h3>${t}</h3><p>${d}</p><span>Conhecer</span></div></a>`).join('');

  const ico = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M4 12.5l5 5L20 6.5"/></svg>';
  const perks = [
    ['Atendimento personalizado', 'Você conversa com quem vai fazer a sua peça, com calma e sem pressa.'],
    ['Peças sob medida', 'Medidas tiradas no seu corpo, para um caimento que é só seu.'],
    ['Acabamento cuidadoso', 'Cada detalhe é decidido com você, da lapela ao botão.'],
    ['Ajustes pós-entrega', 'Se algo precisar de retoque depois da entrega, é só falar com a gente.'],
    ['Orientação de tecidos e cortes', 'Ajudamos a escolher o tecido e o corte certos para a ocasião e a estação.']
  ];
  if ($id('perks')) $id('perks').innerHTML = perks.map(([t, d]) => `<li class="rv">${ico}<b>${t}</b><span>${d}</span></li>`).join('');

  const occ = [
    ['oc-casamento', 'Casamentos', 'Elegância para momentos inesquecíveis.', 'Noivo de terno azul-marinho com flor na lapela', 'vou a um casamento e gostaria de ver opções de terno. Posso informar a data?'],
    ['oc-formatura', 'Formaturas', 'Vista-se à altura da conquista.', 'Homem de terno azul-marinho em salão com lustre de cristal', 'tenho uma formatura e gostaria de ver opções de terno. Posso informar a data?'],
    ['oc-executivo', 'Executivo', 'Sofisticação para o ambiente profissional.', 'Homem de terno azul-marinho com colete em escritório', 'gostaria de ver opções de ternos para o trabalho.']
  ];
  if ($id('occ')) $id('occ').innerHTML = occ.map(([img, t, d, alt, m]) =>
    `<a class="oc rv" href="ocasioes.html#${img.replace('oc-', '')}">${pic(img, alt, '(max-width:900px) 100vw, 33vw')}<div><h3>${t}</h3><p>${d}</p><span>Ver como a gente ajuda</span></div></a>`).join('');

  const items = [
    ['v-terno-marinho', 'Ternos', 'Terno azul-marinho com colete', 'Homem de terno azul-marinho com colete e gravata azul-clara'],
    ['v-blazer-xadrez', 'Blazers', 'Blazer xadrez azul', 'Homem de blazer xadrez azul sentado ao balcão'],
    ['v-terno-preto', 'Ternos', 'Terno preto com colete', 'Terno preto com colete e gravata de bolinhas, fundo escuro'],
    ['v-esporte-bege', 'Esporte Fino', 'Conjunto bege com colete', 'Conjunto bege com colete e gravata azul'],
    ['v-terno-grafite', 'Ternos', 'Terno grafite com colete', 'Homem ajustando o punho de terno grafite em salão com lustres'],
    ['v-blazer-principe', 'Blazers', 'Trespassado príncipe de gales', 'Paletó trespassado xadrez claro, em poltrona junto à lareira'],
    ['v-sandalia', 'Acessórios', 'Sandália de couro', 'Sandália de couro da loja Vittalle'],
    ['v-terno-azul', 'Ternos', 'Terno azul com colete trespassado', 'Homem de terno azul com colete trespassado em poltrona de couro'],
    ['v-esporte-risca', 'Esporte Fino', 'Costume cinza risca', 'Homem de costume cinza risca encostado em parede de mármore'],
    ['v-blazer-azul', 'Blazers', 'Blazer xadrez azul-marinho', 'Homem de blazer xadrez azul-marinho em poltrona de couro'],
    ['cat-acessorios', 'Acessórios', 'Cintos de couro', 'Cintos de couro da loja Vittalle']
  ];
  const kinds = ['Todos', 'Ternos', 'Blazers', 'Esporte Fino', 'Acessórios'];
  if ($id('grid')) {
  document.getElementById('filters').innerHTML = kinds.map((k, i) => `<button type="button" data-k="${k}" aria-pressed="${i === 0}">${k}</button>`).join('');
  document.getElementById('grid').innerHTML = items.map(([img, k, t, alt]) =>
    `<a class="item rv" data-k="${k}" data-wa="Olá! Conheci a Vittalle pelo site e gostaria de consultar a disponibilidade: ${esc(t)} (${esc(k)}).">
      <figure>${pic(img, alt, '(max-width:900px) 50vw, 25vw')}</figure><p>${k}</p><h3>${t}</h3><span>Consultar disponibilidade</span></a>`).join('');
  document.getElementById('filters').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    document.querySelectorAll('#filters button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    document.querySelectorAll('#grid .item').forEach((it) => { it.hidden = b.dataset.k !== 'Todos' && it.dataset.k !== b.dataset.k; });
  });
  }

  const steps = [
    ['Consulta e medidas', 'Conversamos sobre ocasião, caimento e tecido. Suas medidas são tiradas com calma.'],
    ['Escolha do tecido', 'Você decide entre as opções de tecido e acabamento, com a nossa orientação.'],
    ['Prova', 'A peça é ajustada no seu corpo, ao vivo, antes do acabamento final.'],
    ['Entrega', 'A peça pronta para vestir, com ajustes pós-entrega à disposição.']
  ];
  if ($id('steps')) $id('steps').innerHTML = steps.map(([t, d]) => `<li class="rv"><h3>${t}</h3><p>${d}</p></li>`).join('');

  const faq = [
    ['Onde fica a Vittalle Speciale?', 'No Shopping Nova Iguaçu (Pedreira), Piso 1, Loja 3034.'],
    ['Preciso marcar horário?', 'Pode ir direto à loja no horário de funcionamento. Se preferir, chame no WhatsApp e conte a ocasião para combinarmos a sua prova.'],
    ['Quais tamanhos vocês fazem?', 'Depende da linha de tecido: do 44 ao 70 no Fio Tinto e Elastano Liso, do 44 ao 66 no Oxford e do 46 ao 60 no Tropical e na Lã.'],
    ['Vocês ajustam peças que eu já tenho?', 'Sim. Ajustamos caimento, comprimento e estrutura de peças que você já tem.'],
    ['Quais formas de pagamento vocês aceitam?', 'Cartão de crédito, cartão de débito, dinheiro e Pix.']
  ];
  if ($id('faq')) $id('faq').innerHTML = faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');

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
