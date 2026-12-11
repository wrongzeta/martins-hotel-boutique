(() => {
  'use strict';

  const CONFIG = {
    whatsapp: '573105582705',
    mensajeBase: "Hola Martin's Hotel Boutique, quiero consultar disponibilidad:",
    // ID de Google Analytics 4 (formato G-XXXXXXXXXX). Vacío = no se carga ninguna medición.
    gaId: ''
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);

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

  /* ---------- Visor de fotos ---------- */
  const fotos = document.querySelectorAll('.media img, .galeria img');

  if (fotos.length && 'HTMLDialogElement' in window) {
    const visor = document.createElement('dialog');
    visor.className = 'visor';
    visor.setAttribute('aria-label', 'Visor de fotos');
    visor.innerHTML = `
      <button type="button" class="visor-btn visor-cerrar" aria-label="Cerrar">×</button>
      <figure class="visor-figura"><img alt=""></figure>
      <div class="visor-barra">
        <button type="button" class="visor-btn" data-paso="-1" aria-label="Foto anterior">‹</button>
        <p aria-live="polite"></p>
        <button type="button" class="visor-btn" data-paso="1" aria-label="Foto siguiente">›</button>
      </div>`;
    document.body.appendChild(visor);

    const figura = $('.visor-figura', visor);
    const grande = $('img', visor);
    const pie = $('p', visor);
    let grupo = [];
    let actual = 0;

    const titulo = (img) => {
      const bloque = img.closest('figure, .tarjeta');
      const texto = bloque && $('figcaption, h3', bloque);
      return texto ? texto.textContent.trim() : img.alt;
    };

    const mostrar = (i) => {
      actual = (i + grupo.length) % grupo.length;
      const img = grupo[actual];
      grande.src = img.dataset.grande || img.src;
      grande.alt = img.alt;
      pie.textContent = `${titulo(img)} · ${actual + 1} de ${grupo.length}`;
    };

    fotos.forEach((img) => {
      const ampliar = document.createElement('button');
      ampliar.type = 'button';
      ampliar.className = 'ampliar';
      ampliar.setAttribute('aria-label', `Ampliar foto: ${img.alt}`);
      img.before(ampliar);
      ampliar.append(img);

      ampliar.addEventListener('click', () => {
        grupo = [...img.closest('section').querySelectorAll('.ampliar img')];
        mostrar(grupo.indexOf(img));
        visor.showModal();
        evento('ver_foto', { destino: img.getAttribute('src') });
      });
    });

    visor.addEventListener('click', (e) => {
      const paso = e.target.closest('[data-paso]');
      if (paso) mostrar(actual + Number(paso.dataset.paso));
      else if (e.target === figura || e.target.closest('.visor-cerrar')) visor.close();
    });

    visor.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') mostrar(actual - 1);
      if (e.key === 'ArrowRight') mostrar(actual + 1);
    });

    let inicioX = null;
    figura.addEventListener('touchstart', (e) => {
      inicioX = e.touches.length === 1 ? e.touches[0].clientX : null;
    }, { passive: true });
    figura.addEventListener('touchend', (e) => {
      if (inicioX === null) return;
      const dx = e.changedTouches[0].clientX - inicioX;
      if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1));
      inicioX = null;
    }, { passive: true });
  }

  /* ---------- Animación de entrada ---------- */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const objetivos = document.querySelectorAll('.tarjeta, .serv, .galeria figure, .ventaja, .distancias, .faq details, .politicas');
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