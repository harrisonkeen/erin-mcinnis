/* Erin McInnis. Player + clip list, lightbox groups (a[data-lb]), menu, bokeh drift ([data-speed]),
   the doorway loop, and P1's Portraits backdrop (dark fading to light with the scroll) and P2's unrolling strips. Shared by p1.html and p2.html. */
(() => {
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('[data-mail]').forEach(a => { const m = a.dataset.mail.replace('|', '@'); a.href = 'mailto:' + m; a.textContent = m; });
  $$('[data-tel]').forEach(a => { a.href = 'tel:+1' + a.dataset.tel.replace(/\D/g, ''); a.textContent = a.dataset.tel.replace(/-/g, ' '); });

  const phone = matchMedia('(max-width: 900px)'), faces = () => $$('[data-face-phone]').forEach(i => { i.dataset.faceWide ||= i.dataset.face; i.dataset.face = phone.matches ? i.dataset.facePhone : i.dataset.faceWide; });
  faces(); phone.addEventListener('change', faces);   /* phones use a different crop, so a different face box */

  const nav = $('.nav'), btn = $('.menu-btn'), sheet = $('#menu');
  const menu = o => { root.classList.toggle('menu-open', o); btn.setAttribute('aria-expanded', o); btn.textContent = o ? 'Close' : 'Menu'; sheet.inert = !o; };
  menu(false); btn.addEventListener('click', () => menu(!root.classList.contains('menu-open'))); $$('a', sheet).forEach(a => a.addEventListener('click', () => menu(false)));

  const player = $('.player'), clips = $$('.clip');
  const load = (b, auto) => {
    clips.forEach(c => { c.classList.toggle('on', auto && c === b); $('em', c).textContent = auto && c === b ? 'Now playing' : 'Play'; });
    player.classList.toggle('tall', auto && 'tall' in b.dataset);
    player.innerHTML = auto ? `<img class="bed" src="${b.dataset.poster}" alt=""><video src="${b.dataset.play}" poster="${b.dataset.poster}" controls autoplay playsinline></video>`
      : `<button class="player-start" aria-label="Play ${b.dataset.title}"><img src="${b.dataset.poster}" width="1280" height="720" alt=""><span class="btn play"><i></i>Play reel</span></button>`;
    if (!auto) $('button', player).addEventListener('click', () => load(b, true));
  };
  load(clips[0], false);
  clips.forEach(b => b.addEventListener('click', () => { load(b, true); const r = player.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight) player.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' }); }));
  $('[data-start]').addEventListener('click', () => load(clips[0], true));

  const box = document.createElement('div'); box.className = 'lb'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Photo');
  box.innerHTML = '<button class="lb-x" aria-label="Close">&times;</button><button class="lb-p" aria-label="Previous">&#8249;</button><img alt=""><button class="lb-n" aria-label="Next">&#8250;</button>'; document.body.append(box);
  let set = [], i = 0, from; const big = $('img', box);
  const show = n => { i = (n + set.length) % set.length; big.src = set[i].href; big.alt = $('img', set[i]).alt; }, close = () => { box.hidden = true; root.style.overflow = ''; from && from.focus({ preventScroll: true }); };
  $$('a[data-lb]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); from = a; set = $$(`a[data-lb="${a.dataset.lb}"]`); show(set.indexOf(a)); box.hidden = false; root.style.overflow = 'hidden'; $('.lb-x').focus(); }));
  box.addEventListener('click', e => { if (e.target === box || e.target.matches('.lb-x')) close(); }); $('.lb-p').addEventListener('click', () => show(i - 1)); $('.lb-n').addEventListener('click', () => show(i + 1));
  addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); if (!box.hidden) close(); } if (box.hidden) return; if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'Tab') { e.preventDefault(); const f = $$('button', box); f[(f.indexOf(document.activeElement) + (e.shiftKey ? 2 : 1)) % 3].focus(); } });
  let x0; box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); box.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) show(i + (d < 0 ? 1 : -1)); });

  const vid = $('.doorway video');
  if (vid && !still) new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vid.play().catch(() => {}) : vid.pause()), { rootMargin: '200px' }).observe(vid);

  const hero = $('.hero'), contact = $('#contact'), room = $('.room'), gap = $('.gap'), port = $('#portraits');
  const links = $$('.links a'), drift = still ? [] : $$('[data-speed]'), ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const row = $('.strips'); if (row) { if (still || !('IntersectionObserver' in window)) row.classList.add('in'); else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { row.classList.add('in'); o.disconnect(); } }), { threshold: .15 }).observe(row); }
  let tick = false;
  const run = () => { tick = false; const vh = innerHeight; nav.classList.toggle('solid', hero.getBoundingClientRect().bottom < 90);
    const end = contact.getBoundingClientRect().top < 80; nav.classList.toggle('away', end); root.classList.toggle('at-end', end); let cur = ''; links.forEach(a => { if ($(a.getAttribute('href')).getBoundingClientRect().top < vh / 2) cur = a; });
    links.forEach(a => a === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    drift.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom > -200 && r.top < vh + 200) el.style.transform = `translate3d(0,${(-(r.top + r.height / 2 - vh / 2) * el.dataset.speed).toFixed(1)}px,0)`; });
    if (!room) return; const p = port.getBoundingClientRect(); if (p.bottom < -vh || p.top > vh * 2) return;
    const g = gap.getBoundingClientRect(), mid = g.top + g.height / 2;   /* dark while the first prints leave, light before the next heading reaches the middle of the screen */
    room.style.opacity = ease((vh * .98 - mid) / (vh * .55)).toFixed(3); };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  addEventListener('resize', run); run(); addEventListener('load', run);
})();
