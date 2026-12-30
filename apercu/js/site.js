/* Entrée en scène de l'accueil. Rien n'est caché si GSAP ne charge pas ou si le visiteur préfère moins d'animations. */
if (window.gsap && document.querySelector('.scene') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .from('.scene h1 span', { clipPath: 'inset(0 0 100% 0)', yPercent: 22, duration: .9, stagger: .12 })
    .from('.scene img', { x: -140, autoAlpha: 0, duration: 1 }, .35)
    .from('.role', { y: 24, autoAlpha: 0, duration: .6 }, .8);
}

/* Images agrandies au clic : tout bouton de classe « v » qui contient une image. */
{
  const d = document.getElementById('vue'), v = [...document.querySelectorAll('.v')];
  if (d && v.length) {
    const img = d.querySelector('img'), leg = d.querySelector('p');
    let n = 0;
    const show = i => {
      n = (i + v.length) % v.length;
      const s = v[n].querySelector('img');
      img.src = s.src; img.alt = s.alt; leg.textContent = s.alt;
    };
    v.forEach((b, i) => {
      b.setAttribute('aria-label', 'Agrandir : ' + b.querySelector('img').alt);
      b.addEventListener('click', () => { show(i); d.showModal(); });
    });
    document.getElementById('avant').onclick = () => show(n - 1);
    document.getElementById('apres').onclick = () => show(n + 1);
    document.getElementById('fermer').onclick = () => d.close();
    img.onclick = () => d.close();
    d.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(n - 1);
      if (e.key === 'ArrowRight') show(n + 1);
    });
  }
}
