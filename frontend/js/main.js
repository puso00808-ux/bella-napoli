/**
 * Bella Napoli - Script principal del frontend.
 * - Menú hamburguesa responsive
 * - Navbar con sombra al hacer scroll
 * - Parallax suave del hero
 * - Animaciones "reveal on scroll" con IntersectionObserver
 * - Envío del formulario de reservas al backend vía fetch
 */

// Configuración: URL base de la API.
const API_BASE = window.location.port === '4000' || window.location.port === ''
  ? ''
  : 'http://localhost:4000';

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initParallax();
  initReveal();
  initYear();
  initReservaForm();
});

/* ---------- Navbar ---------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');

  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
    links.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => links.classList.remove('open'))
    );
  }

  const onScroll = () => {
    if (window.scrollY > 12) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- Parallax hero ---------- */
function initParallax() {
  const bg = document.getElementById('heroBg');
  if (!bg) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;
  const update = () => {
    const y = Math.min(window.scrollY, 600);
    bg.style.setProperty('--parallax', `${y * 0.35}px`);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
}

/* ---------- Año en el footer ---------- */
function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ---------- Reveal on scroll ---------- */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );
  els.forEach((el) => io.observe(el));
}

/* ---------- Formulario de reservas ---------- */
function initReservaForm() {
  const form = document.getElementById('reservaForm');
  const feedback = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitBtn');
  if (!form) return;

  // Fecha mínima = hoy
  const fechaInput = form.querySelector('input[name="fecha"]');
  if (fechaInput) {
    const hoy = new Date().toISOString().split('T')[0];
    fechaInput.min = hoy;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedback.className = 'form-feedback';
    feedback.textContent = '';

    const data = Object.fromEntries(new FormData(form).entries());
    data.personas = Number(data.personas);

    try {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando…';

      const res = await fetch(`${API_BASE}/api/reservas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detalles = Array.isArray(body.detalles)
          ? ' ' + body.detalles.map((d) => `${d.campo}: ${d.mensaje}`).join(', ')
          : '';
        throw new Error((body.error || 'No se pudo crear la reserva.') + detalles);
      }

      feedback.classList.add('success');
      feedback.textContent = `✅ ${body.mensaje || '¡Reserva confirmada!'} Te hemos apuntado para el ${data.fecha} a las ${data.hora}.`;
      form.reset();
    } catch (err) {
      feedback.classList.add('error');
      feedback.textContent = `⚠️ ${err.message}`;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Confirmar reserva';
    }
  });
}
