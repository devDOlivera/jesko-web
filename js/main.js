/* Jesko — comportamiento del sitio.
   Sin dependencias externas, sin innerHTML con datos del usuario (anti-XSS)
   y compatible con una Content-Security-Policy estricta (script-src 'self'). */
(function () {
  'use strict';

  var CONTACT_EMAIL = 'diegoolivera539@gmail.com';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Año del footer ---------- */
  var anio = document.getElementById('anio');
  if (anio) anio.textContent = String(new Date().getFullYear());

  /* ---------- Menú móvil ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu-principal');

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.querySelector('.visually-hidden').textContent = open ? 'Cerrar menú' : 'Abrir menú';
    nav.classList.toggle('is-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 760) setMenu(false);
    });
  }

  /* ---------- Header con sombra al hacer scroll ---------- */
  var header = document.querySelector('.site-header');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Sección activa en el menú y animación de entrada ---------- */
  if ('IntersectionObserver' in window) {
    var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
    var sections = links
      .map(function (a) { return document.querySelector(a.getAttribute('href')); })
      .filter(Boolean);

    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObserver.observe(s); });

    if (!reduceMotion) {
      var revealEls = document.querySelectorAll('.section-head, .card, .plan, .steps li, .faq details, .contact-form');
      var revealObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      revealEls.forEach(function (el) {
        el.classList.add('reveal');
        revealObserver.observe(el);
      });
    }
  }

  /* ---------- Formulario de contacto ---------- */
  var form = document.getElementById('form-contacto');
  if (!form) return;

  var fields = {
    nombre: form.elements.nombre,
    email: form.elements.email,
    servicio: form.elements.servicio,
    mensaje: form.elements.mensaje
  };
  var honeypot = form.elements.sitio_web;
  var status = document.getElementById('form-status');
  var counter = document.getElementById('mensaje-count');
  var lastSubmit = 0;

  // Preseleccionar el servicio desde los botones "Pedir información" / "Quiero mi cupo"
  document.querySelectorAll('[data-servicio]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-servicio');
      var opts = fields.servicio.options;
      for (var i = 0; i < opts.length; i++) {
        if (opts[i].value === value) { fields.servicio.selectedIndex = i; break; }
      }
      setTimeout(function () { fields.nombre.focus({ preventScroll: true }); }, reduceMotion ? 0 : 450);
    });
  });

  // Limpia caracteres de control y espacios sobrantes
  function clean(value, keepNewlines) {
    var v = String(value || '');
    v = keepNewlines
      ? v.replace(/[\u0000-\u0009\u000B\u000C\u000E-\u001F\u007F]/g, '')
      : v.replace(/[\u0000-\u001F\u007F]/g, ' ');
    return v.trim();
  }

  var EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;

  var rules = {
    nombre: function (v) {
      if (!v) return 'Escribí tu nombre.';
      if (v.length < 2) return 'El nombre es muy corto.';
      if (v.length > 80) return 'Máximo 80 caracteres.';
      return '';
    },
    email: function (v) {
      if (!v) return 'Escribí tu email.';
      if (v.length > 120 || !EMAIL_RE.test(v)) return 'Revisá el formato del email (ej: nombre@correo.com).';
      return '';
    },
    servicio: function (v) { return v ? '' : 'Elegí una opción.'; },
    mensaje: function (v) {
      if (!v) return 'Contanos brevemente qué necesitás.';
      if (v.length < 10) return 'El mensaje es muy corto (mínimo 10 caracteres).';
      if (v.length > 1500) return 'Máximo 1500 caracteres.';
      return '';
    }
  };

  function validate(name) {
    var input = fields[name];
    var msg = rules[name](clean(input.value, name === 'mensaje'));
    var err = document.getElementById(name + '-error');
    err.textContent = msg; // textContent: nunca se interpreta como HTML
    if (msg) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return !msg;
  }

  Object.keys(fields).forEach(function (name) {
    fields[name].addEventListener('blur', function () {
      if (fields[name].value) validate(name);
    });
    fields[name].addEventListener('input', function () {
      if (fields[name].getAttribute('aria-invalid') === 'true') validate(name);
    });
  });

  function updateCounter() {
    counter.textContent = fields.mensaje.value.length + ' / 1500';
  }
  fields.mensaje.addEventListener('input', updateCounter);
  updateCounter();

  function setStatus(text, type) {
    status.textContent = text;
    status.className = 'form-status' + (type ? ' is-' + type : '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus('', '');

    // Bots: si completaron el campo oculto, se descarta en silencio.
    if (honeypot && honeypot.value) return;

    // Evita envíos repetidos muy seguidos.
    var now = Date.now();
    if (now - lastSubmit < 5000) {
      setStatus('Esperá unos segundos antes de volver a enviar.', 'error');
      return;
    }

    var firstInvalid = null;
    Object.keys(fields).forEach(function (name) {
      if (!validate(name) && !firstInvalid) firstInvalid = fields[name];
    });
    if (firstInvalid) {
      firstInvalid.focus();
      setStatus('Revisá los campos marcados.', 'error');
      return;
    }

    lastSubmit = now;
    var data = {
      nombre: clean(fields.nombre.value),
      email: clean(fields.email.value),
      servicio: clean(fields.servicio.value),
      mensaje: clean(fields.mensaje.value, true)
    };

    var subject = 'Consulta web Jesko: ' + data.servicio;
    var body =
      'Nombre: ' + data.nombre + '\n' +
      'Email: ' + data.email + '\n' +
      'Me interesa: ' + data.servicio + '\n\n' +
      data.mensaje;

    // encodeURIComponent evita inyección de cabeceras (cc, bcc, etc.) en el mailto.
    var href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    window.location.href = href;
    setStatus('¡Listo! Se abrió tu app de correo con el mensaje. Solo tenés que tocar "Enviar". Si no se abrió, escribinos a ' + CONTACT_EMAIL + '.', 'ok');
  });
})();
