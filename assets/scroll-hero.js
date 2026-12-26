(() => {
  const home = document.getElementById('home');
  if (!home || !home.classList.contains('sh') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $ = id => document.getElementById(id);
  const texto = home.querySelector('.hero-content'), pie = home.querySelector('.hero-bottom'), mesa = $('sh-mesa'), sentado = $('sh-sentado'), azul = $('sh-azul'),
    pers = $('sh-pers'), levanta = $('sh-levanta'), solido = $('sh-pie'), holo = $('sh-holo'), scan = $('sh-scan'), peana = $('sh-peana'), num = $('sh-num'),
    escena = home.querySelector('.sh-stage');
  const fichas = [...home.querySelectorAll('.sh-ficha')].map(el => ({ el, p: el.querySelector('span'), t: el.querySelector('span').textContent }));
  const tramo = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
  const suave = u => u * u * (3 - 2 * u);
  const mezcla = (a, b, u) => a + (b - a) * u;
  const RUIDO = '01<>/{}#$%&ABCDEF';
  let actual = 0, pendiente = false;

  function pinta(p) {
    const movil = matchMedia('(max-width: 820px), (orientation: portrait)').matches, alto = escena.clientHeight;
    const fuera = suave(tramo(p, .04, .14));
    texto.style.opacity = pie.style.opacity = $('sh-obra').style.opacity = 1 - fuera;
    texto.style.transform = `translateY(${-60 * fuera}px)`;
    texto.style.visibility = pie.style.visibility = fuera === 1 ? 'hidden' : 'visible';
    // la mesa se acerca al centro antes de que se levante
    const centra = suave(tramo(p, .05, .16));
    mesa.style.transform = movil ? `scale(${1 + .15 * centra})` : `translateX(${-18 * centra}vw) scale(${1 + .06 * centra})`;
    sentado.style.opacity = p < .18 ? 1 : 0;
    const cae = suave(tramo(p, .25, .4)), sube = suave(tramo(p, .24, .38));
    azul.style.transform = `translateY(${101 - 101 * sube - 6 * sube}%)`;
    // personaje: aparece junto a la silla, salta al centro y queda de pie
    const h = Math.min(alto * (movil ? .5 : .68), alto - 190), suelo = alto - alto * .1;
    // arranca delante de la silla, esté donde esté la mesa
    const silla = mesa.getBoundingClientRect();
    const x = mezcla(silla.left + silla.width * .28 - innerWidth / 2, 0, cae);
    const y = mezcla(silla.bottom - silla.height * .08, suelo, cae);
    pers.style.opacity = p < .18 ? 0 : 1;
    pers.style.height = `${h}px`;
    pers.style.transform = `translate(${x}px, ${y - h}px) rotate(${-7 * Math.sin(Math.PI * cae)}deg)`;
    const dePie = cae > .55;
    levanta.style.opacity = dePie ? 0 : 1;
    const s = suave(tramo(p, .48, .82));
    solido.style.opacity = dePie ? 1 : 0;
    solido.style.clipPath = `inset(0 0 ${s * 100}% 0)`;
    holo.style.opacity = dePie ? 1 : 0;
    holo.style.clipPath = `inset(${(1 - s) * 100}% 0 0 0)`;
    scan.style.top = `${(1 - s) * h}px`;
    scan.style.opacity = s > 0 && s < 1 ? 1 : 0;
    peana.style.opacity = num.style.opacity = suave(tramo(p, .4, .48));
    num.textContent = String(Math.round(s * 100)).padStart(3, '0');
    fichas.forEach((f, i) => {
      const u = tramo(p, .52 + i * .11, .64 + i * .11), n = Math.round(u * f.t.length);
      f.el.style.opacity = tramo(p, .5 + i * .11, .54 + i * .11);
      f.el.style.transform = `translateY(${(1 - suave(tramo(p, .5 + i * .11, .56 + i * .11))) * 30}px)`;
      f.p.textContent = f.t.slice(0, n) + (u > 0 && u < 1 ? RUIDO[(n * 7) % RUIDO.length] : '');
    });
  }

  const objetivo = () => tramo(-home.getBoundingClientRect().top, 0, home.offsetHeight - escena.clientHeight);
  function paso() {
    const meta = objetivo();
    actual = Math.abs(meta - actual) < .001 ? meta : actual + (meta - actual) * .18;
    pinta(actual);
    pendiente = actual !== meta;
    if (pendiente) requestAnimationFrame(paso);
  }
  const pide = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(paso); } };
  addEventListener('scroll', pide, { passive: true });
  addEventListener('resize', pide);
  actual = objetivo(); pinta(actual);
})();
