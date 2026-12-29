{
const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
const lenis = !calm && mouse && window.Lenis ? new Lenis({ lerp: .11 }) : null;
if (lenis) { const tick = t => { lenis.raf(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
const glide = (y, now) => lenis && !lenis.resize() ? lenis.scrollTo(y, { immediate: now, force: true }) : scrollTo({ top: y, behavior: now || calm ? 'auto' : 'smooth' });

/* One tile per film: a poster, a silent loop, and a button that swaps in the full film */
const tiles = FILMS.map((f, i) => {
  const t = document.createElement('figure');
  t.className = 'tile'; t.film = f; t.style.setProperty('--i', i);
  const name = `${f.title}, ${f.note}`;
  t.innerHTML = `<div class="shot" style="aspect-ratio:${f.size.join('/')}">
    <img src="poster/${f.id}.webp" alt="Still from ${name}" ${i < 3 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
    <video class="loop" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>
    ${f.full ? `<button class="play" type="button" aria-label="Play ${name}, with sound"></button>`
             : `<a class="play" href="${f.watch}" target="_blank" rel="noopener" aria-label="Watch ${name}"></a>`}
    </div><figcaption>${f.title}<span>${f.note}</span></figcaption>`;
  const v = t.querySelector('.loop');
  v.muted = true;                                  // iPhones need this set in script too
  v.addEventListener('playing', () => v.classList.add('on'));
  return t;
});

/* Two balanced columns; on a phone the columns dissolve and the order is the list's */
const lay = group => {
  const cols = [0, 0].map(() => Object.assign(document.createElement('div'), { className: 'col' })), h = [0, 0];
  let side = 0;
  for (const t of tiles) {
    if (group && t.film.group !== group) { quiet(t); continue; }
    // left, right, left, right, so rows read in the list's order, unless one side runs long
    const c = h[side] - h[1 - side] > .3 ? 1 - side : side;
    side = 1 - c;
    cols[c].append(t); h[c] += t.film.size[1] / t.film.size[0] + .1;
  }
  $('wall').replaceChildren(...cols);
};

/* Silent loops load just before they are needed and only run while on screen */
const want = new Set();
const run = t => {
  const v = t.querySelector('.loop');
  if (calm || t.sound || document.hidden) return;
  if (!v.src) v.src = `preview/${t.film.id}.mp4`;
  v.play().catch(() => {});                        // a phone in Low Power Mode keeps the poster
};
const near = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target.querySelector('.loop');
  if (e.isIntersecting && !calm && !v.src) { v.src = `preview/${e.target.film.id}.mp4`; v.preload = 'auto'; }
}), { rootMargin: '70% 0px' });
const view = new IntersectionObserver(es => es.forEach(e => {
  const t = e.target;
  if (e.isIntersecting) { want.add(t); run(t); }
  else { want.delete(t); t.querySelector('.loop').pause(); t.sound?.pause(); }
}), { rootMargin: '4% 0px' });
document.addEventListener('visibilitychange', () => want.forEach(t => document.hidden ? t.querySelector('.loop').pause() : run(t)));
addEventListener('pointerdown', () => want.forEach(run), { passive: true });

/* Click: the full film plays in place, with sound. Only one at a time. */
const quiet = t => {
  if (!t.sound) return;
  t.sound.pause(); t.sound.removeAttribute('src'); t.sound.load(); t.sound.remove(); t.sound = null;
  t.querySelector('.shot').classList.remove('sound');
  if (want.has(t)) run(t);
};
const sound = t => {
  tiles.forEach(o => o !== t && quiet(o));
  const v = document.createElement('video');
  v.className = 'full'; v.controls = v.playsInline = true; v.poster = `poster/${t.film.id}.webp`;
  v.setAttribute('aria-label', `${t.film.title}, ${t.film.note}`);
  v.src = `video/${t.film.id}.mp4`;
  v.addEventListener('ended', () => { if (!document.fullscreenElement) quiet(t); });
  t.sound = v; t.querySelector('.shot').append(v); t.querySelector('.shot').classList.add('sound');
  t.querySelector('.loop').pause();
  v.play().catch(() => {}); v.focus({ preventScroll: true });
  $('dot').classList.remove('on');
};
$('wall').addEventListener('click', e => { const b = e.target.closest('button.play'); if (b) sound(b.closest('.tile')); });
addEventListener('keydown', e => { if (e.key === 'Escape') tiles.forEach(quiet); });

/* Work, About, Contact and the two groups each have a link of their own */
const groups = { 'launch-films': 'launch', 'brand-campaigns': 'brand' };
let shown;
const route = first => {
  const h = location.hash.slice(1), film = tiles.find(t => t.film.id === h);
  const page = h === 'about' || h === 'contact' ? h : 'work', key = page + (groups[h] || '');
  if (key !== shown) {
    tiles.forEach(quiet);
    for (const p of ['work', 'about', 'contact']) $('v-' + p).hidden = p !== page;
    if (page === 'work') { lay(groups[h]); requestAnimationFrame(() => want.forEach(run)); }
    const m = document.querySelector('main'); m.style.animation = 'none'; m.offsetWidth; m.style.animation = '';
    shown = key;
    if (first !== true) glide(0, true);
  }
  document.querySelectorAll('nav a').forEach(a => {
    const on = a.hash === '#' + (groups[h] ? h : page);
    a.classList.toggle('here', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  });
  if (film) requestAnimationFrame(() => glide(film.getBoundingClientRect().top + scrollY - 40, first === true));
  meter();
};
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (a.hash === location.hash || (a.hash === '#work' && !location.hash)) return glide(0);
  history.pushState(null, '', a.hash); route();
});
addEventListener('hashchange', route);
addEventListener('popstate', route);

/* Progress ring */
const meter = () => {
  const max = root.scrollHeight - innerHeight, p = max > 40 ? Math.min(1, scrollY / max) : 0;
  $('down').hidden = max <= 40;
  $('ring').style.strokeDashoffset = 1 - p;
  $('down').classList.toggle('up', p > .97);
  $('down').setAttribute('aria-label', p > .97 ? 'Back to top' : 'Scroll down');
};
addEventListener('scroll', meter, { passive: true });
addEventListener('resize', meter);
$('down').onclick = () => glide($('down').classList.contains('up') ? 0 : scrollY + innerHeight * .8);

/* Light and dark */
const lit = () => $('light').setAttribute('aria-pressed', root.classList.contains('light'));
$('light').onclick = () => { const on = root.classList.toggle('light'); try { localStorage.dcLight = on ? '1' : '0'; } catch {} lit(); };
lit();

/* The round Play label that follows the mouse */
if (mouse) {
  const dot = $('dot'); let x = 0, y = 0, dx = 0, dy = 0, raf = 0;
  const step = () => {
    const k = calm ? 1 : .24; dx += (x - dx) * k; dy += (y - dy) * k;
    dot.style.transform = `translate3d(${dx}px,${dy}px,0)`;
    raf = Math.abs(x - dx) + Math.abs(y - dy) > .2 ? requestAnimationFrame(step) : 0;
  };
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    const on = !!e.target.closest?.('.play');
    if (on && !dot.classList.contains('on')) { dx = x; dy = y; }
    dot.classList.toggle('on', on);
    if (on && !raf) raf = requestAnimationFrame(step);
  }, { passive: true });
  document.addEventListener('pointerleave', () => dot.classList.remove('on'));
}

route(true);
tiles.forEach(t => { near.observe(t); view.observe(t); });
}
