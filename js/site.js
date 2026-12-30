/* Entrée en scène de l'accueil. Rien n'est caché si GSAP ne charge pas ou si le visiteur préfère moins d'animations. */
if (window.gsap && document.querySelector('.scene') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .from('.scene h1 span', { clipPath: 'inset(0 0 100% 0)', yPercent: 22, duration: .9, stagger: .12 })
    .from('.scene img', { x: -140, autoAlpha: 0, duration: 1 }, .35)
    .from('.role', { y: 24, autoAlpha: 0, duration: .6 }, .8);
}

/* Avant / après : le curseur suit la souris, le doigt ou les flèches du clavier.
   Au doigt, on attend un geste horizontal : un geste vertical fait défiler la page comme d'habitude. */
const curseur = el => {
  const r = el.querySelector('input');
  let depart = null;
  const poser = p => {
    p = Math.min(100, Math.max(0, p));
    el.classList.remove('attend', 'entre');
    el.style.setProperty('--p', p + '%');
    r.value = p;
    r.setAttribute('aria-valuetext', Math.round(p) + ' % de modélisation');
  };
  const suivre = e => {
    const b = el.getBoundingClientRect();
    poser((e.clientX - b.left) / b.width * 100);
  };
  const lacher = () => { depart = null; el.classList.remove('tire'); };
  r.addEventListener('input', () => poser(+r.value));
  el.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary) return;
    depart = e;
    if (e.pointerType !== 'touch') { el.setPointerCapture(e.pointerId); suivre(e); }
  });
  el.addEventListener('pointermove', e => {
    if (!depart || e.pointerId !== depart.pointerId) return;
    if (!el.classList.contains('tire')) {
      const dx = Math.abs(e.clientX - depart.clientX), dy = Math.abs(e.clientY - depart.clientY);
      if (e.pointerType === 'touch' ? dx < 6 || dx < dy : !dx) return;
      el.classList.add('tire');
    }
    suivre(e);
  });
  el.addEventListener('pointerup', e => {
    if (depart && e.pointerType === 'touch' && !el.classList.contains('tire')) suivre(e);
    lacher();
  });
  el.addEventListener('pointercancel', lacher);
};
document.querySelectorAll('.ba').forEach(curseur);

/* Première apparition : la grande image passe du gris au rendu, puis le curseur s'arrête au milieu. */
{
  const g = document.querySelector('.ba.ouvre');
  if (g && window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const jouer = () => g.classList.replace('attend', 'entre');
    g.classList.add('attend');
    new IntersectionObserver((vus, o) => {
      if (!vus.some(x => x.isIntersecting)) return;
      o.disconnect();
      Promise.all([...g.querySelectorAll('img')].map(i => i.decode())).then(jouer, jouer);
    }, { threshold: .5 }).observe(g);
  }
}

/* Images agrandies au clic : tout bouton « v » qui contient une image, et le bouton « Agrandir » des avant / après. */
{
  const d = document.getElementById('vue'), v = [...document.querySelectorAll('.v, .agrandir')];
  if (d && v.length) {
    const img = d.querySelector('img'), leg = d.querySelector('p');
    let n = 0;
    const show = i => {
      n = (i + v.length) % v.length;
      d.querySelector('.ba')?.remove();
      const fig = v[n].closest('figure'), ba = fig && fig.querySelector('.ba');
      img.hidden = !!ba;
      if (ba) {
        const c = ba.cloneNode(true);
        c.classList.remove('attend', 'entre');
        c.querySelectorAll('img').forEach(x => { x.loading = 'eager'; x.sizes = '100vw'; });
        curseur(c);
        img.after(c);
        leg.textContent = fig.querySelector('figcaption b').textContent + ' : à gauche la modélisation, à droite le rendu.';
        return;
      }
      const s = v[n].querySelector('img');
      img.src = s.src; img.alt = s.alt; leg.textContent = s.alt;
    };
    v.forEach((b, i) => {
      const s = b.querySelector('img');
      b.setAttribute('aria-label', 'Agrandir : ' + (s ? s.alt : b.closest('figure').querySelector('figcaption b').textContent));
      b.addEventListener('click', () => { show(i); d.showModal(); });
    });
    document.getElementById('avant').onclick = () => show(n - 1);
    document.getElementById('apres').onclick = () => show(n + 1);
    document.getElementById('fermer').onclick = () => d.close();
    img.onclick = () => d.close();
    d.addEventListener('keydown', e => {
      if (e.target.type === 'range') return;
      if (e.key === 'ArrowLeft') show(n - 1);
      if (e.key === 'ArrowRight') show(n + 1);
    });
  }
}
