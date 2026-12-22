/* Portfólio: filtros e foto ampliada. As peças ficam no HTML (portfolio.html), para o Google e para o painel de edição.
   Em cada peça: data-k = categoria, data-file = nome da foto; nome, cor, tecido e acabamento são textos do cartão.
   Um campo com "—" ainda não foi informado e não aparece na foto ampliada. */
{
  const grid = document.getElementById('pfGrid');
  const filt = document.getElementById('pfFilters');
  const count = document.getElementById('pfCount');
  const cards = [...grid.querySelectorAll('.pf-item')];
  const txt = (el, s) => { const x = el.querySelector(s); return x ? x.textContent.trim() : ''; };
  const filled = (v) => v && v !== '—';

  // quantidade de peças em cada filtro (some o filtro sem peças)
  filt.querySelectorAll('button').forEach((b) => {
    const n = b.dataset.k === 'Todos' ? cards.length : cards.filter((c) => c.dataset.k === b.dataset.k).length;
    b.querySelector('small').textContent = n;
    b.hidden = !n;
  });
  let shown = cards.slice();
  const setCount = (k) => { count.textContent = `${shown.length} ${shown.length === 1 ? 'peça' : 'peças'}${k === 'Todos' ? '' : ' em ' + k}`; };
  setCount('Todos');
  filt.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = b.dataset.k;
    filt.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    shown = cards.filter((c) => { const on = k === 'Todos' || c.dataset.k === k; c.hidden = !on; return on; });
    setCount(k);
  });

  // foto ampliada com os detalhes
  const lb = document.getElementById('lb');
  const wa = (m) => 'https://wa.me/5521972672477?text=' + encodeURIComponent(m + '\n\n(Enviada pelo site, página Portfólio)');
  let at = null;
  const open = (card) => {
    at = card;
    const img = card.querySelector('img');
    const big = document.getElementById('lbImg');
    const srcs = (img.getAttribute('srcset') || '').split(',').map((x) => x.trim().split(/\s+/)[0]).filter(Boolean);
    big.src = srcs[srcs.length - 1] || img.getAttribute('src');
    big.alt = img.alt;
    const name = txt(card, '.pf-name'), kind = txt(card, '.pf-kind');
    document.getElementById('lbKind').textContent = kind;
    document.getElementById('lbTitle').textContent = name;
    const dl = document.getElementById('lbDl');
    dl.textContent = '';
    const rows = [['Categoria', kind]].concat([...card.querySelectorAll('.pf-data div')].map((d) => [txt(d, 'dt'), txt(d, 'dd')]));
    for (const [a, b] of rows) {
      if (!filled(b)) continue;
      const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = a; dd.textContent = b; div.append(dt, dd); dl.append(div);
    }
    document.getElementById('lbWa').href = wa(`Olá! Vi no portfólio da Vittalle a peça "${name}" (${kind}) e gostaria de consultar a disponibilidade.`);
    if (!lb.open) lb.showModal();
  };
  const step = (d) => { const p = shown.indexOf(at); open(shown[(p + d + shown.length) % shown.length]); };
  grid.addEventListener('click', (e) => { const c = e.target.closest('.pf-item'); if (c) open(c); });
  grid.addEventListener('keydown', (e) => { const c = e.target.closest('.pf-item'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(c); } });
  document.getElementById('lbPrev').addEventListener('click', () => step(-1));
  document.getElementById('lbNext').addEventListener('click', () => step(1));
  document.getElementById('lbX').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
}
