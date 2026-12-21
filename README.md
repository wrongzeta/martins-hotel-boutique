# Martin's Hotel Boutique — frontend (v1, validación de diseño)

Sitio estático, mobile-first, sin build ni dependencias. Objetivo: validar diseño y publicar vista previa en GitHub Pages antes de conectar reservas y apuntar el dominio.

## Estructura

    index.html
    README.md
    assets/css/styles.css
    assets/js/main.js
    assets/img/

## Publicar la vista previa

1. Crear repositorio público `martins-hotel-preview`.
2. Subir `index.html`, `README.md` y la carpeta `assets/`.
3. Settings -> Pages -> Source: `Deploy from a branch` -> `main` / `/ (root)`.
4. Abrir la URL `*.github.io` y revisar en móvil real y escritorio.

## Pasar a producción en GoDaddy

- Reemplazar `og:url` y el texto del footer por el dominio definitivo.
- Añadir `CNAME` solo si el hosting final es GitHub Pages con dominio propio; si migra a hosting GoDaddy, subir los archivos por FTP y activar HTTPS.
- Completar los `TODO` de mapa, link de pagos y motor de reservas.

## Imágenes

Guarda cada foto en `assets/img/` con estos nombres exactos y medidas recomendadas:

| Archivo | Uso | Medida |
|---|---|---|
| hero-atardecer.jpg | Fondo del hero (desenfoque 3px) | 1200x900, menos de 350 KB |
| habitacion-doble.jpg | Tarjeta doble | 900x620 |
| habitacion-especial.jpg | Tarjeta pareja | 900x620 |
| habitacion-familiar.jpg | Tarjeta familiar | 900x620 |
| piscina-dia.jpg | Galería día | 900x1200 |
| piscina-atardecer.jpg | Galería atardecer | 900x1200 |
| piscina-anochecer.jpg | Galería anochecer | 900x1200 |
| piscina-vista-dia.jpg | Galería de día | 1280x720 |
| terraza-dia.jpg | Galería de día (zona social) | 1280x720 |
| bar-dia.jpg | Galería de día | 1280x720 |
| recorrido-poster.jpg | Portada del video de recorrido | 480x860 |

Video: `assets/video/recorrido-terraza.mp4` (480x860, sin audio, ~6 MB, `preload="none"`). Los dos videos `WhatsApp Video 2026-12-05...` no se usan en la página.
| bar-noche.jpg | Galería bar | 900x1200 |
| og-portada.jpg | Vista previa al compartir | 1200x630 |

El fondo del hero se define en `.hero::before` del CSS. `hero-terraza.jpg` queda sin uso y se puede borrar cuando llegue una foto de día derecha.

## Convenciones

- Rutas relativas siempre (`./assets/...`). Nada de rutas absolutas.
- Externos con `https://`, `target="_blank"` y `rel="noopener noreferrer"`.
- Sin claves ni tokens en el HTML: solo datos públicos de pago.
- Imágenes comprimidas, con `width`/`height` y `loading="lazy"` salvo el hero.

## Pendientes antes de publicar

Lo que falta pedir al propietario está en `PENDIENTES-PROPIETARIO.md`.


- [ ] Dominio definitivo: `canonical`, `og:url`, `og:image`, JSON-LD, y quitar "dominio provisional" del footer
- [ ] Fotos adicionales de la galería (zona social, baños, fachada, bar de día)
- [ ] Servicios reales del hotel (wifi, parqueadero, recepción, TV, nevera)
- [ ] Preguntas frecuentes y políticas oficiales (horarios, cancelación, niños, mascotas)
- [ ] Datos o link de pagos (nunca claves ni tokens en el HTML)
- [ ] Validar Lobby: tarifas, anticipo del 50% y medios de pago
- [ ] Tiempos a Piscilago, Lagosol y Playa Hawai (hoy sin minutos)
- [ ] Revisión legal de la política de datos
- [ ] Confirmar el RNT 83846 en la consulta pública