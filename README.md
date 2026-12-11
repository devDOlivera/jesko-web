# Sitio web de Jesko

Sitio estático (HTML + CSS + JavaScript puro, sin dependencias) listo para subir a cualquier hosting.

## Estructura

```
index.html          Página principal
404.html            Página de error
css/styles.css      Estilos
js/main.js          Menú móvil, animaciones y formulario de contacto
assets/             Logo, íconos e imagen para redes (og-image.png)
fonts/              Tipografías Space Grotesk e Inter (licencia libre OFL), alojadas en el sitio
.htaccess           Seguridad, HTTPS y caché para hosting Apache (Hostinger, DonWeb, cPanel)
_headers            Lo mismo para Netlify / Cloudflare Pages
vercel.json         Lo mismo para Vercel
robots.txt, sitemap.xml, site.webmanifest
```

## Antes de publicar

1. Reemplazá `TU-DOMINIO` en `robots.txt` y `sitemap.xml` por tu dominio real.
2. En `index.html`, cambiá `og:image` por la URL completa: `https://TU-DOMINIO/assets/og-image.png` (así se ve la vista previa al compartir el link en WhatsApp o redes).
3. Subí **todo el contenido de la carpeta** a la raíz del hosting (`public_html` en hostings con cPanel). Asegurate de subir también `.htaccess` (es un archivo oculto).
4. Activá el certificado SSL (HTTPS) en tu hosting. Es gratis en casi todos.

## Cómo editar

- **Precios y planes:** sección `<!-- PLANES -->` de `index.html`, y el bloque `ld+json` del `<head>`.
- **Nuevo producto o servicio:** copiá un `<li class="card">` dentro de `#servicios` y agregá la opción en el `<select id="servicio">` del formulario.
- **Email de contacto:** `index.html` y la constante `CONTACT_EMAIL` en `js/main.js`.

## Formulario de contacto

El formulario no guarda datos: valida los campos y abre la app de correo del visitante con el mensaje ya escrito para `diegoolivera539@gmail.com`. Así no hace falta servidor ni base de datos, y no hay datos personales almacenados que proteger.

Si más adelante querés que los mensajes lleguen sin abrir la app de correo, se puede conectar a un servicio como Formspree o a un backend propio. En ese caso hay que agregar su dominio en `connect-src` / `form-action` de la Content-Security-Policy.

## Seguridad aplicada

- **Content-Security-Policy estricta:** solo se cargan scripts, estilos e imágenes del propio sitio. Sin scripts ni estilos inline, sin CDNs ni fuentes externas.
- **Headers:** HSTS, `X-Content-Type-Options`, `X-Frame-Options` / `frame-ancestors` (anti-clickjacking), `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`.
- **HTTPS forzado** y sin listado de carpetas (`.htaccess`).
- **Formulario:** validación de largo y formato, limpieza de caracteres de control, `encodeURIComponent` para evitar inyección en el mailto, campo trampa (honeypot) contra bots y espera entre envíos. Los mensajes al usuario se escriben con `textContent`, nunca como HTML.
- **Enlaces externos** con `rel="noopener noreferrer"`.

Accesibilidad: HTML semántico, enlace "Saltar al contenido", navegación con teclado, foco visible, etiquetas en todos los campos, errores anunciados a lectores de pantalla y respeto de "reducir movimiento".
