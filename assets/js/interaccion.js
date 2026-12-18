// Atajos, botones por habitación y menú activo
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const destinos = {
  'Ubicación tranquila': '#ubicacion',
  'Piscina en terraza': '#piscina',
  'Aire acondicionado': '#tarifas',
  'Desayuno incluido': '.faq details:nth-of-type(1)',
  'Parqueadero cubierto': '.galeria--ancha figure:nth-child(3)',
  'Bar y coctelería': '.galeria--4 figure:nth-child(4)',
  'Baño privado': '#habitaciones',
  'Zona social': '.galeria--ancha figure:nth-child(2)',
  'Pasadía': '.serv:nth-child(1)',
  'Decoraciones': '.faq details:nth-of-type(7)'
};

function irA(destino) {
  if (destino.matches('details')) destino.open = true;
  const esSeccion = destino.matches('section');
  destino.scrollIntoView({
    behavior: sinMovimiento ? 'auto' : 'smooth',
    block: esSeccion ? 'start' : 'center'
  });
  if (!esSeccion && !sinMovimiento) {
    destino.animate(
      [{ boxShadow: '0 0 0 5px #C39A5F' }, { boxShadow: '0 0 0 5px transparent' }],
      { duration: 1800, delay: 400 }
    );
  }
}

function crearBoton(clase, texto) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = clase;
  boton.textContent = texto;
  return boton;
}

/* ---------- Chips de la portada ---------- */
$$('.datos .chip').forEach((chip) => {
  const texto = chip.textContent.trim();
  const destino = $(destinos[texto]);
  if (!destino) return;

  const enlace = document.createElement('a');
  enlace.className = 'chip';
  enlace.href = `#${destino.closest('section').id}`;
  enlace.textContent = texto;
  enlace.addEventListener('click', (e) => {
    e.preventDefault();
    irA(destino);
  });
  chip.replaceWith(enlace);
});

/* ---------- Tarjetas de servicios ---------- */
$$('.comodidades .ventaja').forEach((tarjeta) => {
  const titulo = tarjeta.querySelector('h3').textContent.trim();
  const destino = $(destinos[titulo]);
  if (!destino) return;

  const boton = crearBoton('ver-mas', 'Ver más →');
  boton.setAttribute('aria-label', `Ver más sobre ${titulo}`);
  boton.addEventListener('click', () => irA(destino));
  tarjeta.append(boton);
});

/* ---------- Consultar una habitación ---------- */
const formulario = $('#form-reserva');

$$('.habitaciones .tarjeta').forEach((tarjeta, i) => {
  const boton = crearBoton('btn btn--fantasma', 'Consultar esta habitación');
  boton.addEventListener('click', () => {
    $('#tipo').selectedIndex = i;
    $('#huespedes').value = i === 2 ? '4' : '2';
    irA(formulario);
    $('#llegada').focus({ preventScroll: true });
  });
  tarjeta.querySelector('.cuerpo').append(boton);
});

/* ---------- Menú: sección activa ---------- */
const enlacesMenu = $$('.nav a, .panel a');

const observador = new IntersectionObserver((entradas) => {
  entradas.filter((entrada) => entrada.isIntersecting).forEach(({ target }) => {
    enlacesMenu.forEach((a) => {
      if (a.getAttribute('href') === `#${target.id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-40% 0px -55% 0px' });

$$('main > section[id]').forEach((seccion) => observador.observe(seccion));