// Pousada Drírios House — 19/12/2026
(() => {
  const topo = document.getElementById('topo');
  const abrir = topo.querySelector('.topo__abrir');
  const menu = document.getElementById('menu');
  const abertura = document.getElementById('inicio');
  const whats = document.querySelector('.whats-fixo');

  const aoRolar = () => {
    topo.classList.toggle('rolando', scrollY > 8);
    topo.classList.toggle('solido', scrollY > abertura.offsetHeight - 90);
    whats.classList.toggle('visivel', scrollY > abertura.offsetHeight - 120);
  };
  addEventListener('scroll', aoRolar, { passive: true });
  addEventListener('resize', aoRolar, { passive: true });
  aoRolar();

  const fecharMenu = () => {
    topo.classList.remove('aberto');
    abrir.setAttribute('aria-expanded', 'false');
    abrir.setAttribute('aria-label', 'Abrir menu');
  };
  abrir.addEventListener('click', () => {
    const aberto = topo.classList.toggle('aberto');
    abrir.setAttribute('aria-expanded', String(aberto));
    abrir.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) fecharMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && topo.classList.contains('aberto')) { fecharMenu(); abrir.focus(); } });

  // Cliques no WhatsApp, para quando a pousada ligar o Google Tag Manager
  window.dataLayer = window.dataLayer || [];
  document.querySelectorAll('[data-evento]').forEach(a => a.addEventListener('click', () => {
    window.dataLayer.push({ event: 'clique_whatsapp', local: a.dataset.evento });
  }));
})();

// Transições por rolagem também em navegadores sem animation-timeline (ex.: Safari antigo no iPhone)
(() => {
  if (CSS.supports('animation-timeline: view()') || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('sem-rolagem');
  const io = new IntersectionObserver(itens => itens.forEach(i => {
    if (i.isIntersecting) { i.target.classList.add('visto'); io.unobserve(i.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.casa__texto h2, .casa__texto > p, .casa__foto, .cabeca h2, .cabeca p, .quarto, .detalhe__foto, .detalhe__frase, .lugar__texto, .lugar__mapa, .reserva__caixa, .duvidas details').forEach((el, n) => {
    el.classList.add('revela');
    el.style.transitionDelay = (n % 4) * 70 + 'ms';
    io.observe(el);
  });
})();
