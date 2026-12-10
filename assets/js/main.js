(() => {
  'use strict';

  const CONFIG = {
    whatsapp: '573105582705',
    mensajeBase: "Hola Martin's Hotel Boutique, quiero consultar disponibilidad:",
    // ID de Google Analytics 4 (formato G-XXXXXXXXXX). Vacío = no se carga ninguna medición.
    gaId: ''
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Medición (solo si hay gaId) ---------- */
  const iniciarMedicion = () => {
    if (!CONFIG.gaId) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', CONFIG.gaId);
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(CONFIG.gaId)}`;
    document.head.appendChild(s);
  };

  const evento = (nombre, params) => {
    if (typeof window.gtag === 'function') window.gtag('event', nombre, params || {});
  };

  iniciarMedicion();

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-evento]');
    if (el) evento(el.dataset.evento, { destino: el.dataset.destino || '' });
  });

  /* ---------- Menú móvil ---------- */
  const boton = $('.hamburguesa');
  const panel = $('#panel-movil');

  const cerrarMenu = () => {
    if (!panel || !boton) return;
    panel.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-label', 'Abrir menú');
  };

  if (boton && panel) {
    boton.addEventListener('click', () => {
      const abierto = boton.getAttribute('aria-expanded') === 'true';
      panel.classList.toggle('abierto', !abierto);
      boton.setAttribute('aria-expanded', String(!abierto));
      boton.setAttribute('aria-label', abierto ? 'Abrir menú' : 'Cerrar menú');
    });
    panel.addEventListener('click', (e) => {
      if (e.target.closest('a')) cerrarMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') cerrarMenu();
    });
  }

  /* ---------- Sombra del header ---------- */
  const header = $('.sitio-header');
  if (header) {
    const sombra = () => header.classList.toggle('pegado', window.scrollY > 8);
    sombra();
    window.addEventListener('scroll', sombra, { passive: true });
  }

  /* ---------- Año del pie ---------- */
  const anio = $('#anio');
  if (anio) anio.textContent = String(new Date().getFullYear());

  /* ---------- Carrusel de fotos ---------- */
  const carrusel = $('.carrusel');
  if (carrusel) {
    const pista = $('.carrusel-pista', carrusel);
    const anterior = $('[data-dir="-1"]', carrusel);
    const siguiente = $('[data-dir="1"]', carrusel);
    const slides = pista ? Array.from(pista.children) : [];

    if (pista && anterior && siguiente && slides.length > 1) {
      const comportamiento = reduce ? 'auto' : 'smooth';
      const limite = () => pista.scrollWidth - pista.clientWidth - 2;
      const paso = () => slides[1].offsetLeft - slides[0].offsetLeft;

      const actualizar = () => {
        anterior.disabled = pista.scrollLeft <= 2;
        siguiente.disabled = pista.scrollLeft >= limite();
      };

      const mover = (dir) => pista.scrollBy({ left: dir * paso(), behavior: comportamiento });

      const avanzar = () => {
        if (pista.scrollLeft >= limite()) pista.scrollTo({ left: 0, behavior: comportamiento });
        else mover(1);
      };

      let timer = null;
      let detenido = reduce;
      const parar = () => { clearInterval(timer); timer = null; };
      const iniciar = () => { if (!detenido && !timer) timer = setInterval(avanzar, 4500); };
      const detenerParaSiempre = () => { detenido = true; parar(); };

      anterior.addEventListener('click', () => { detenerParaSiempre(); mover(-1); });
      siguiente.addEventListener('click', () => { detenerParaSiempre(); mover(1); });
      pista.addEventListener('pointerdown', detenerParaSiempre);
      pista.addEventListener('wheel', detenerParaSiempre, { passive: true });
      carrusel.addEventListener('keydown', detenerParaSiempre);
      carrusel.addEventListener('pointerenter', parar);
      carrusel.addEventListener('pointerleave', iniciar);
      carrusel.addEventListener('focusin', parar);
      pista.addEventListener('scroll', actualizar, { passive: true });
      window.addEventListener('resize', actualizar);
      actualizar();

      if ('IntersectionObserver' in window) {
        new IntersectionObserver((entradas) => {
          entradas.forEach((entrada) => (entrada.isIntersecting ? iniciar() : parar()));
        }, { threshold: 0.4 }).observe(carrusel);
      }
    }
  }

  /* ---------- Fechas (en hora local, no UTC) ---------- */
  const form = $('#form-reserva');
  const llegada = $('#llegada');
  const salida = $('#salida');
  const error = $('#error-fechas');

  const pad = (n) => String(n).padStart(2, '0');
  const isoLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const sumarDias = (valor, n) => {
    const [a, m, d] = valor.split('-').map(Number);
    return isoLocal(new Date(a, m - 1, d + n));
  };

  if (llegada && salida) {
    const hoy = isoLocal(new Date());
    llegada.min = hoy;
    salida.min = sumarDias(hoy, 1);

    llegada.addEventListener('change', () => {
      if (!llegada.value) return;
      const minSalida = sumarDias(llegada.value, 1);
      salida.min = minSalida;
      if (salida.value && salida.value <= llegada.value) salida.value = minSalida;
    });
  }

  const fechaLegible = (valor) => {
    if (!valor) return '';
    const [a, m, d] = valor.split('-');
    return `${d}/${m}/${a}`;
  };

  const mostrarError = (mensaje, campo) => {
    if (error) {
      error.textContent = mensaje;
      error.classList.add('error');
    }
    if (campo) campo.focus();
  };

  /* ---------- Consulta por WhatsApp ---------- */
  if (form && llegada && salida) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (error) { error.textContent = ''; error.classList.remove('error'); }

      if (!llegada.value || !salida.value) {
        mostrarError('Selecciona las fechas de llegada y salida.', llegada);
        return;
      }
      if (salida.value <= llegada.value) {
        mostrarError('La salida debe ser posterior a la llegada.', salida);
        return;
      }

      const lineas = [
        CONFIG.mensajeBase,
        `• Llegada: ${fechaLegible(llegada.value)}`,
        `• Salida: ${fechaLegible(salida.value)}`,
        `• Alojamiento: ${$('#tipo').value}`,
        `• Huéspedes: ${$('#huespedes').value}`,
        '¿Me confirman tarifa y disponibilidad? Gracias.'
      ];

      evento('contacto_whatsapp', { destino: 'formulario' });
      const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lineas.join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  /* ---------- Animación de entrada ---------- */
  const objetivos = document.querySelectorAll('.tarjeta, .serv, .ventaja, .distancias, .faq details, .politicas, .carrusel');
  if (!reduce && 'IntersectionObserver' in window && objetivos.length) {
    objetivos.forEach((el) => el.classList.add('revelar'));
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visible');
          obs.unobserve(entrada.target);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    objetivos.forEach((el) => obs.observe(el));
  }
})();