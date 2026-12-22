/* Portfólio — nova versão (prévia). Fotos reais da Vittalle (img/fotos do site). */
{
  // [arquivo, categoria, nome, cor, tecido, acabamento, descrição da foto]
  // Tecido e acabamento ficam vazios até o Mec informar: o que está vazio não aparece.
  const items = [
    ['dsc7479', 'Blazers', 'Blazer azul-petróleo', 'Azul-petróleo, com camisa azul-clara', '', '', 'Cliente de blazer azul-petróleo e camisa azul-clara, de óculos escuros'],
    ['dsc7510', 'Blazers', 'Blazer azul-petróleo com calça clara', 'Azul-petróleo e azul-claro', '', '', 'Cliente de blazer azul-petróleo, camisa e calça claras'],
    ['dsc7506', 'Blazers', 'Blazer azul-petróleo, look completo', 'Azul-petróleo e azul-claro', '', '', 'Cliente ajustando a lapela do blazer azul-petróleo'],
    ['loja-39', 'Ternos', 'Terno azul-marinho com gravata', 'Azul-marinho, com camisa e gravata azuis', '', '', 'Cliente de terno azul-marinho, camisa e gravata azuis, na loja'],
    ['loja-31', 'Esporte Fino', 'Polo de manga longa vinho', 'Vinho, com calça bege', '', '', 'Cliente de polo vinho de manga longa e calça bege, na loja'],
    ['loja-30', 'Esporte Fino', 'Camisa branca estampada', 'Branca, com bermuda bege', '', '', 'Cliente de camisa branca estampada e bermuda bege, na loja'],
    ['dsc7387', 'Esporte Fino', 'Camiseta preta com bermuda', 'Preta, com bermuda cinza', '', '', 'Cliente de camiseta preta e bermuda cinza'],
    ['dsc7292', 'Esporte Fino', 'Camiseta vermelha', 'Vermelha', '', '', 'Cliente de camiseta vermelha ao ar livre'],
    ['cintos', 'Acessórios', 'Cintos de couro', 'Marrom e preto', '', '', 'Cintos de couro marrom e preto expostos na loja'],
    ['dsc6180', 'Calçados', 'Sapato preto de amarrar', 'Preto, com sola clara', '', '', 'Sapato preto de amarrar com sola clara, em exposição'],
    ['dsc6237', 'Calçados', 'Tênis preto de couro', 'Preto, com sola branca', '', '', 'Tênis preto de couro com sola branca, em exposição'],
    ['sandalia', 'Calçados', 'Chinelo de couro', 'Caramelo e preto', '', '', 'Chinelo de couro caramelo com a marca Vittalle']
  ];
  const kinds = ['Todos', 'Ternos', 'Blazers', 'Esporte Fino', 'Acessórios', 'Calçados'];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const msg = (it) => `Olá! Vi no portfólio da Vittalle a peça "${it[2]}" (${it[1]}) e gostaria de consultar a disponibilidade.`;
  const wa = (m) => 'https://wa.me/5521972672477?text=' + encodeURIComponent(m + '\n\n(Enviada pelo site, página Portfólio)');
  const src = (f, w) => `img/p-${f}-${w}.webp`;

  const grid = document.getElementById('pfGrid');
  const filt = document.getElementById('pfFilters');
  const count = document.getElementById('pfCount');
  const n = (k) => (k === 'Todos' ? items.length : items.filter((x) => x[1] === k).length);
  filt.innerHTML = kinds.filter((k) => n(k)).map((k, i) => `<button type="button" data-k="${k}" aria-pressed="${i === 0}">${k} <small>${n(k)}</small></button>`).join('');
  grid.innerHTML = items.map((it, i) =>
    `<button type="button" class="item pf-item rv" data-k="${it[1]}" data-i="${i}" aria-label="Ver detalhes: ${esc(it[2])}">
      <figure><img src="${src(it[0], 800)}" srcset="${src(it[0], 800)} 800w, ${src(it[0], 1600)} 1000w" sizes="(max-width:900px) 50vw, 25vw" alt="${esc(it[6])}" loading="lazy"></figure>
      <p>${it[1]}</p><h3>${esc(it[2])}</h3><span>Ver detalhes</span></button>`).join('');

  let shown = items.map((_, i) => i);
  const setCount = (k) => { count.textContent = `${shown.length} ${shown.length === 1 ? 'peça' : 'peças'}${k === 'Todos' ? '' : ' em ' + k}`; };
  setCount('Todos');
  filt.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = b.dataset.k;
    filt.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    shown = [];
    grid.querySelectorAll('.pf-item').forEach((el) => { const on = k === 'Todos' || el.dataset.k === k; el.hidden = !on; if (on) shown.push(+el.dataset.i); });
    setCount(k);
  });

  // Foto ampliada com detalhes
  const lb = document.getElementById('lb');
  let at = 0;
  const open = (i) => {
    at = i;
    const it = items[i];
    const img = document.getElementById('lbImg');
    img.src = src(it[0], 1600);
    img.alt = it[6];
    document.getElementById('lbKind').textContent = it[1];
    document.getElementById('lbTitle').textContent = it[2];
    const rows = [['Categoria', it[1]], ['Cor', it[3]], ['Tecido', it[4]], ['Acabamento', it[5]]].filter((r) => r[1]);
    document.getElementById('lbDl').innerHTML = rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
    document.getElementById('lbWa').href = wa(msg(it));
    if (!lb.open) lb.showModal();
  };
  const step = (d) => { const p = shown.indexOf(at); open(shown[(p + d + shown.length) % shown.length]); };
  grid.addEventListener('click', (e) => { const b = e.target.closest('.pf-item'); if (b) open(+b.dataset.i); });
  document.getElementById('lbPrev').addEventListener('click', () => step(-1));
  document.getElementById('lbNext').addEventListener('click', () => step(1));
  document.getElementById('lbX').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
}
