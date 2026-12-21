// Aplica en la página el contenido editable de data/contenido.json
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const valido = (n) => Number.isFinite(n) && n > 0;
const cop = (n) => `$${new Intl.NumberFormat('es-CO').format(Math.round(n))}`;
const poner = (el, n) => {
  if (el && valido(n)) el.textContent = cop(n);
};

async function cargarDatos() {
  try {
    const res = await fetch('./data/contenido.json', { cache: 'no-cache' });
    return res.ok ? await res.json() : null;
  } catch (error) {
    console.warn('No se pudo cargar el contenido editable.', error);
    return null; // Quedan los valores escritos en el HTML
  }
}

function aplicarTarifas(tarifas) {
  const filas = ['ventilador', 'aire']
    .flatMap((clima) => ['p2', 'p3', 'p4'].map((p) => tarifas[clima]?.[p]));

  $$('.tarifas-tabla th[scope="row"]').forEach((th, i) => {
    const [baja, alta] = th.parentElement.querySelectorAll('td b');
    poner(baja, filas[i]?.baja);
    poner(alta, filas[i]?.alta);
  });

  const desde = [tarifas.ventilador?.p2, tarifas.aire?.p2, tarifas.aire?.p4];
  $$('.habitaciones .precio b').forEach((b, i) => poner(b, desde[i]?.baja));
}

function aplicarExtras(extras) {
  const claves = ['pasadia', 'cumple', 'romantica'];
  $$('.serv .val').forEach((el, i) => poner(el, extras[claves[i]]));

  // Precios dentro de frases: busca los valores originales de index.html
  const originales = {
    '$75.000': extras.pasadia,
    '$70.000': extras.cumple,
    '$85.000': extras.romantica
  };
  const actualizar = (m) => (valido(originales[m]) ? cop(originales[m]) : m);

  $$('.habitaciones .desc, .faq details p').forEach((p) => {
    p.textContent = p.textContent.replaceAll(/\$(75|70|85)\.000/g, actualizar);
  });
}

function aplicarFotos(fotos) {
  const archivos = {
    doble: 'habitacion-doble',
    pareja: 'habitacion-especial',
    familiar: 'habitacion-familiar',
    piscina: 'piscina-dia',
    atardecer: 'piscina-atardecer',
    anochecer: 'piscina-anochecer',
    bar: 'bar-noche',
    vistaDia: 'piscina-vista-dia',
    terrazaDia: 'terraza-dia',
    barDia: 'bar-dia',
    fachada: 'fachada-noche',
    terraza: 'terraza-piscina-noche',
    parqueadero: 'parqueadero'
  };

  // Primero se localizan todas las imágenes y luego se cambian
  Object.entries(archivos)
    .map(([clave, base]) => [$(`img[src$="/${base}.jpg"]`), fotos[clave]])
    .forEach(([img, ruta]) => {
      if (!img || typeof ruta !== 'string') return;
      const limpia = ruta.replace(/^\.?\//, '');
      const permitida = /^assets\/img\/[^?#:]+\.(jpe?g|png|webp)$/i.test(limpia);
      if (permitida && !limpia.includes('..')) img.src = `./${limpia}`;
    });
}

function mostrarAviso(aviso) {
  if (!aviso.activo || !aviso.texto) return;
  const p = document.createElement('p');
  p.className = 'promo';
  p.textContent = `${aviso.texto} `;

  const wa = $('.wa-flotante');
  if (wa) {
    const enlace = document.createElement('a');
    enlace.href = `${wa.href.split('?')[0]}?text=${encodeURIComponent(`Hola, vi el aviso en la página: ${aviso.texto} Quiero consultar disponibilidad.`)}`;
    enlace.target = '_blank';
    enlace.rel = 'noopener noreferrer';
    enlace.dataset.evento = 'contacto_whatsapp';
    enlace.dataset.destino = 'aviso';
    enlace.textContent = 'Consultar →';
    p.append(enlace);
  }
  $('main')?.prepend(p);
}

const datos = await cargarDatos();

if (datos) {
  const { tarifas = {}, extras = {}, fotos = {}, aviso = {} } = datos;
  aplicarTarifas(tarifas);
  aplicarExtras(extras);
  aplicarFotos(fotos);
  mostrarAviso(aviso);
}