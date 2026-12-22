/* Catálogo da nova versão: cópia do app.js do site (foto ampliada e botão Separar), com o aviso de origem na mensagem. */
document.documentElement.classList.add('js');
  (function(){
    const els = document.querySelectorAll('.section-head, .explore-card, .service-card, .perk, .occ, .process-item, .malha-sub, .gallery-item, .faq-list details, .location > div, .store-grid > *');
    els.forEach(el => el.classList.add('reveal'));
    if(!('IntersectionObserver' in window)){ els.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:0.08, rootMargin:'0px 0px -40px 0px'});
    els.forEach((el,i) => { el.style.transitionDelay = ((i % 4) * 70) + 'ms'; io.observe(el); });
  })();
  /* Regua lateral (desktop): cada marca leva a sua pagina em todas as paginas,
     nao so nas que tem foto ampliada */
  document.querySelectorAll('.tick').forEach(t => {
    const go = () => { if(t.dataset.href) location.href = t.dataset.href; };
    t.setAttribute('role','link');
    t.setAttribute('tabindex','0');
    t.addEventListener('click', go);
    t.addEventListener('keydown', (e) => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
  });

  const lightbox = document.getElementById('lightbox');
  if(lightbox){
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  const lbClose = document.getElementById('lbClose');
  let lastFocus = null;
  function openLightbox(src, cap, alt){
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || cap || '';
    lbCap.textContent = cap || '';
    lightbox.classList.add('open');
    lbClose.focus();
  }
  function closeLightbox(){
    lightbox.classList.remove('open');
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function makeActivatable(el, handler){
    el.setAttribute('role','button');
    el.setAttribute('tabindex','0');
    el.addEventListener('click', handler);
    el.addEventListener('keydown', (e) => {
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); handler(e); }
    });
  }
  document.querySelectorAll('.gallery-item, .malha-item').forEach(item => {
    makeActivatable(item, () => {
      const img = item.querySelector('img');
      openLightbox(item.dataset.full || img.src, item.dataset.cap || img.alt, img.alt);
    });
  });
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if(e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if(!lightbox.classList.contains('open')) return;
    if(e.key === 'Escape') closeLightbox();
    /* com a foto aberta, o Tab fica no botao Fechar em vez de andar pela pagina escondida atras */
    else if(e.key === 'Tab'){ e.preventDefault(); lbClose.focus(); }
  });
  }

  /* Catalogo: o cliente separa os tecidos de que gostou e manda a lista pronta no WhatsApp.
     A selecao fica guardada so no navegador do cliente (localStorage). */
  (function(){
    const items = document.querySelectorAll('.malha-item');
    if(!items.length) return;
    const KEY = 'vittalle-tecidos-separados';
    let picked = [];
    try { picked = JSON.parse(localStorage.getItem(KEY)); } catch(e){ picked = []; }
    /* dado guardado fora do formato esperado (lista de textos) e descartado */
    if(!Array.isArray(picked)) picked = [];
    picked = picked.filter(p => typeof p === 'string');
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(picked)); } catch(e){} };
    const label = (it) => {
      const ref = it.querySelector('.malha-ref'), name = it.querySelector('.malha-name');
      return ((ref ? ref.textContent.trim() + ' ' : '') + (name ? name.textContent.trim() : '')).trim();
    };

    const bar = document.createElement('div');
    bar.className = 'pick-bar';
    bar.setAttribute('role','region');
    bar.setAttribute('aria-label','Tecidos separados');
    bar.innerHTML = '<span class="pick-count" aria-live="polite"></span>' +
      '<a class="pick-send" target="_blank" rel="noopener">Enviar no WhatsApp</a>' +
      '<button type="button" class="pick-clear">Limpar</button>';
    document.body.appendChild(bar);
    const count = bar.querySelector('.pick-count');
    const send = bar.querySelector('.pick-send');

    const buttons = [];
    function render(){
      const valid = picked.filter(p => buttons.some(b => b.dataset.pick === p));
      if(valid.length !== picked.length){ picked = valid; save(); }
      buttons.forEach(b => {
        const on = picked.includes(b.dataset.pick);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? '✓ Separado' : '+ Separar';
        b.closest('.malha-item').classList.toggle('picked', on);
      });
      const n = picked.length;
      count.textContent = n === 1 ? '1 tecido separado' : n + ' tecidos separados';
      const msg = 'Olá, vi o site da Vittalle Speciale e separei estes tecidos do catálogo:\n' +
        picked.map(p => '- ' + p).join('\n') + '\nPodemos conversar sobre a peça?';
      send.href = 'https://wa.me/5521972672477?text=' + encodeURIComponent(msg + '\n\n(Enviada pelo site, página Catálogo)');
      bar.classList.toggle('show', n > 0);
      document.body.classList.toggle('has-pick', n > 0);
    }

    items.forEach(it => {
      const info = it.querySelector('.malha-info');
      const id = label(it);
      if(!info || !id) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'malha-pick';
      b.dataset.pick = id;
      b.setAttribute('aria-label', 'Separar ' + id);
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        picked = picked.includes(id) ? picked.filter(p => p !== id) : picked.concat(id);
        save(); render();
      });
      b.addEventListener('keydown', (e) => e.stopPropagation());
      info.appendChild(b);
      buttons.push(b);
    });
    bar.querySelector('.pick-clear').addEventListener('click', () => { picked = []; save(); render(); });
    render();
  })();

  // FAQ: um link direto para uma pergunta (ex.: processo.html#tamanhos) abre a resposta
  (function(){
    function openFromHash(){
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch(e){ return; }
      if(!id) return;
      const el = document.getElementById(id);
      if(!el || el.tagName !== 'DETAILS' || !el.closest('.faq-list')) return;
      el.open = true;
      el.classList.add('faq-hit');
      el.scrollIntoView({block:'start'});
    }
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
  })();
