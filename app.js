// Pousada Drírios House — 19/12/2026
(() => {
  const topo = document.getElementById('topo');
  const abrir = topo.querySelector('.topo__abrir');
  const menu = document.getElementById('menu');
  const abertura = document.getElementById('inicio');
  const whats = document.querySelector('.whats-fixo');

  const reserva = document.getElementById('reserva');
  // some enquanto a pessoa monta o pedido, para não cobrir os campos
  const naReserva = () => { if (!reserva) return false; const r = reserva.getBoundingClientRect(); return r.top < innerHeight * .75 && r.bottom > innerHeight * .4; };
  const aoRolar = () => {
    topo.classList.toggle('rolando', scrollY > 8);
    topo.classList.toggle('solido', scrollY > abertura.offsetHeight - 90);
    whats.classList.toggle('visivel', scrollY > abertura.offsetHeight - 120 && !naReserva());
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
  document.querySelectorAll('.casa__texto h2, .casa__texto > p, .casa__foto, .cabeca h2, .cabeca p, .detalhe__foto, .detalhe__frase, .lugar__texto, .lugar__mapa, .reserva__caixa, .duvidas details').forEach((el, n) => {
    el.classList.add('revela');
    el.style.transitionDelay = (n % 4) * 70 + 'ms';
    io.observe(el);
  });
})();

// Filmes feitos da própria foto: entram por cima dela, só depois que a página abriu
(() => {
  const rede = navigator.connection;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (rede && rede.saveData)) return;
  const ver = new IntersectionObserver(l => l.forEach(({ target: img, isIntersecting }) => {
    let v = img.nextElementSibling;
    if (!v && isIntersecting) {
      v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, src: img.dataset.viva, className: 'viva' });
      v.setAttribute('aria-hidden', 'true');
      v.tabIndex = -1;
      v.disablePictureInPicture = true;
      v.addEventListener('playing', () => v.classList.add('tocando'), { once: true });
      img.after(v);
    }
    if (v) isIntersecting ? v.play().catch(() => {}) : v.pause();
  }), { rootMargin: '80px' });
  const ligar = () => document.querySelectorAll('[data-viva]').forEach(i => {
    if (innerWidth >= Number(i.dataset.vivaMin || 0)) ver.observe(i);
  });
  document.readyState === 'complete' ? ligar() : addEventListener('load', () => setTimeout(ligar, 300));
})();

// Janelas dos quartos: no computador uma se abre; no celular as miniaturas levam até ela
(() => {
  const lista = document.getElementById('lista-quartos');
  const quartos = [...lista.children];
  const mini = document.querySelector('.janelinhas');
  const botoes = [...mini.children];
  const suave = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const abrir = i => {
    quartos.forEach((q, k) => {
      q.classList.toggle('aberto', k === i);
      q.querySelector('.quarto__abrir').setAttribute('aria-expanded', String(k === i));
    });
    botoes.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  };
  quartos.forEach((q, i) => q.querySelector('.quarto__abrir').addEventListener('click', () => {
    abrir(i);
    q.querySelector('[data-quero]').focus({ preventScroll: true });
  }));
  botoes.forEach((b, i) => b.addEventListener('click', () => {
    const q = quartos[i];
    lista.scrollTo({ left: q.offsetLeft - (lista.clientWidth - q.offsetWidth) / 2, behavior: suave });
  }));
  lista.addEventListener('scroll', () => {
    const meio = lista.scrollLeft + lista.clientWidth / 2;
    const perto = quartos.map(q => Math.abs(q.offsetLeft + q.offsetWidth / 2 - meio));
    abrir(perto.indexOf(Math.min(...perto)));
  }, { passive: true });
  mini.hidden = false;
  abrir(0);
})();

// Chaveiro: mostra a escolha e deixa o pedido pronto no WhatsApp. Nada é guardado nem enviado pelo site.
(() => {
  const f = document.getElementById('chave');
  const enviar = document.getElementById('enviar'), tag = f.querySelector('.chaveiro');
  const poe = (id, t) => { document.getElementById(id).textContent = t; };
  const { chegada, saida } = f.elements;
  const hospedes = f.querySelector('output');
  const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const depois = (s, k) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + k); return iso(d); };
  const dito = (s, month = 'long') => new Date(s + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month }).replace('.', '');
  chegada.min = iso(new Date());
  saida.min = depois(chegada.min, 1);
  const balancar = () => { tag.classList.remove('balanca'); tag.offsetWidth; tag.classList.add('balanca'); };
  const escrever = () => {
    if (chegada.value) {
      saida.min = depois(chegada.value, 1);
      if (saida.value && saida.value <= chegada.value) saida.value = saida.min;
    }
    const quarto = f.elements.quarto.value, g = Number(hospedes.textContent);
    const gente = `${g} ${g > 1 ? 'pessoas' : 'pessoa'}`;
    let curto = 'Datas a combinar', quando = 'Ainda estou escolhendo as datas';
    if (chegada.value && saida.value) {
      curto = `${dito(chegada.value, 'short')} a ${dito(saida.value, 'short')}`;
      quando = `Datas: de ${dito(chegada.value)} a ${dito(saida.value)}`;
    } else if (chegada.value) { curto = `A partir de ${dito(chegada.value, 'short')}`; quando = `Chegada em ${dito(chegada.value)}`; }
    poe('chave-quarto', quarto || 'Seu quarto');
    poe('chave-datas', curto);
    poe('chave-gente', gente);
    const texto = `Olá! Vim pelo site da Drírios. ${quarto ? `Gostei do quarto: ${quarto}` : 'Quero ajuda para escolher o quarto'}. ${quando}. Para ${gente}. O que está livre e qual o valor?`;
    poe('chave-aviso', `${quarto || 'Quarto a escolher'}, ${curto}, ${gente}`);
    enviar.href = 'https://wa.me/5547997667577?text=' + encodeURIComponent(texto);
    const [menos, mais] = f.querySelectorAll('[data-soma]');
    menos.disabled = g <= Number(hospedes.dataset.min);
    mais.disabled = g >= Number(hospedes.dataset.max);
  };
  f.addEventListener('click', e => {
    const b = e.target.closest('[data-soma]');
    if (!b) return;
    hospedes.textContent = Math.min(hospedes.dataset.max, Math.max(hospedes.dataset.min, Number(hospedes.textContent) + Number(b.dataset.soma)));
    escrever(); balancar();
  });
  f.addEventListener('change', () => { escrever(); balancar(); });
  f.addEventListener('submit', e => e.preventDefault());
  document.querySelectorAll('[data-quero]').forEach(a => a.addEventListener('click', () => {
    f.querySelector(`input[value="${a.dataset.quero}"]`).checked = true;
    escrever();
    setTimeout(balancar, 700);
  }));
  f.hidden = false;
  escrever();
})();
