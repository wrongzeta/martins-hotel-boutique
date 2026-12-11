(async () => {
  'use strict';

  let datos;
  try {
    const res = await fetch('./data/contenido.json', { cache: 'no-cache' });
    if (!res.ok) return;
    datos = await res.json();
  } catch {
    return; // Si falla, quedan los valores escritos en el HTML
  }

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const valido = (n) => Number.isFinite(n) && n > 0;
  const cop = (n) => `$${new Intl.NumberFormat('es-CO').format(Math.round(n))}`;
  const poner = (el, n) => { if (el && valido(n)) el.textContent = cop(n); };
  const { tarifas = {}, extras = {}, fotos = {}, aviso = {} } = datos;

  /* ---------- Tabla y tarjetas ---------- */
  const filas = ['ventilador', 'aire'].flatMap((c) => ['p2', 'p3', 'p4'].map((p) => tarifas[c]?.[p]));
  $$('.tarifas-tabla th[scope="row"]').forEach((th, i) => {
    const [baja, alta] = th.parentElement.querySelectorAll('td b');
    poner(baja, filas[i]?.baja);
    poner(alta, filas[i]?.alta);
  });
  const desde = [tarifas.ventilador?.p2, tarifas.aire?.p2, tarifas.aire?.p4];
  $$('.habitaciones .precio b').forEach((b, i) => poner(b, desde[i]?.baja));

  /* ---------- Servicios adicionales ---------- */
  const claves = ['pasadia', 'cumple', 'romantica'];
  $$('.serv .val').forEach((el, i) => poner(el, extras[claves[i]]));

  // Precios dentro de frases: busca los valores originales de index.html
  const originales = { '$75.000': extras.pasadia, '$70.000': extras.cumple, '$85.000': extras.romantica };
  $$('.habitaciones .desc, .faq details p').forEach((p) => {
    p.textContent = p.textContent.replace(/\$(75|70|85)\.000/g,
      (m) => (valido(originales[m]) ? cop(originales[m]) : m));
  });

  /* ---------- Fotos ---------- */
  const archivos = {
    doble: 'habitacion-doble', pareja: 'habitacion-especial', familiar: 'habitacion-familiar',
    piscina: 'piscina-dia', atardecer: 'piscina-atardecer', bar: 'bar-noche',
    fachada: 'fachada-noche', terraza: 'terraza-piscina-noche', parqueadero: 'parqueadero'
  };
  Object.entries(archivos)
    .map(([clave, base]) => [$(`img[src$="/${base}.jpg"]`), fotos[clave]])
    .forEach(([img, ruta]) => {
      if (!img || typeof ruta !== 'string') return;
      const limpia = ruta.replace(/^\.?\//, '');
      if (/^assets\/img\/[^?#:]+\.(jpe?g|png|webp)$/i.test(limpia) && !limpia.includes('..')) {
        img.src = `./${limpia}`;
      }
    });

  /* ---------- Aviso destacado ---------- */
  if (aviso.activo && aviso.texto) {
    const p = document.createElement('p');
    p.className = 'promo';
    p.textContent = aviso.texto;
    $('main')?.prepend(p);
  }

  /* ---------- Calculadora ---------- */
  const calc = $('#calculadora');
  const wa = $('.wa-flotante');
  if (!calc || !wa) return;

  const texto = (id) => $(id).selectedOptions[0].text;
  const calcular = () => {
    const noche = tarifas[$('#c-clima').value]?.[$('#c-personas').value]?.[$('#c-temporada').value];
    const noches = Math.min(30, Math.max(1, parseInt($('#c-noches').value, 10) || 1));
    const clave = $('#c-extra').value;
    const extra = clave ? extras[clave] : 0;
    if (!valido(noche) || (clave && !valido(extra))) { calc.hidden = true; return; }

    const total = noche * noches + extra;
    calc.querySelector('output').textContent =
      `Total estimado: ${cop(total)} · Anticipo del 50%: ${cop(total / 2)}`;

    const mensaje = [
      'Hola, quiero consultar disponibilidad:',
      `• Personas: ${texto('#c-personas')}`,
      `• Clima: ${texto('#c-clima')}`,
      `• Temporada: ${texto('#c-temporada')}`,
      `• Noches: ${noches}`,
      `• Decoración: ${texto('#c-extra')}`,
      `• Total estimado: ${cop(total)}`
    ].join('\n');
    calc.querySelector('a').href = `${wa.href.split('?')[0]}?text=${encodeURIComponent(mensaje)}`;
  };

  calc.hidden = false;
  calc.addEventListener('input', calcular);
  calcular();
})();