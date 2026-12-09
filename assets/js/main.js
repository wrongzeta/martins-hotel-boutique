(() => {
  'use strict';

  const CONFIG = {
    whatsapp: '573105582705',
    mensajeBase: "Hola Martin's Hotel Boutique, quiero consultar disponibilidad:"
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);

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

  const header = $('.sitio-header');
  if (header) {
    const sombra = () => header.classList.toggle('pegado', window.scrollY > 8);
    sombra();
    window.addEventListener('scroll', sombra, { passive: true });
  }

  const anio = $('#anio');
  if (anio) anio.textContent = String(new Date().getFullYear());

  const form = $('#form-reserva');
  const llegada = $('#llegada');
  const salida = $('#salida');
  const error = $('#error-fechas');

  const iso = (d) => d.toISOString().split('T')[0];
  if (llegada && salida) {
    llegada.min = iso(new Date());
    salida.min = iso(new Date());
    llegada.addEventListener('change', () => {
      if (!llegada.value) return;
      const minSalida = new Date(llegada.value);
      minSalida.setDate(minSalida.getDate() + 1);
      salida.min = iso(minSalida);
      if (salida.value && salida.value <= llegada.value) salida.value = iso(minSalida);
    });
  }

  const fechaLegible = (valor) => {
    if (!valor) return '';
    const [a, m, d] = valor.split('-');
    return `${d}/${m}/${a}`;
  };

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (error) { error.textContent = ''; error.classList.remove('error'); }

      if (!llegada.value || !salida.value) {
        if (error) { error.textContent = 'Selecciona las fechas de llegada y salida.'; error.classList.add('error'); }
        llegada.focus();
        return;
      }
      if (salida.value <= llegada.value) {
        if (error) { error.textContent = 'La salida debe ser posterior a la llegada.'; error.classList.add('error'); }
        salida.focus();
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

      const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lineas.join('\n'))}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const objetivos = document.querySelectorAll('.tarjeta, .serv, .galeria figure, .ventaja, .distancias');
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