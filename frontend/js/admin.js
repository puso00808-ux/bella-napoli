/**
 * Bella Napoli - Panel de administración.
 * - Login con JWT (POST /api/auth/login)
 * - Listado de reservas con filtros (GET /api/reservas, requiere admin)
 * - Eliminar reservas (DELETE /api/reservas/:id)
 */

const API_BASE = window.location.port === '4000' || window.location.port === ''
  ? ''
  : 'http://localhost:4000';

const TOKEN_KEY = 'bella_napoli_token';

const loginView = document.getElementById('loginView');
const dashboardView = document.getElementById('dashboardView');
const loginForm = document.getElementById('loginForm');
const loginBtn = document.getElementById('loginBtn');
const loginMessage = document.getElementById('loginMessage');
const adminUser = document.getElementById('adminUser');
const logoutBtn = document.getElementById('logoutBtn');
const tbody = document.getElementById('reservasTbody');
const adminCount = document.getElementById('adminCount');
const adminMessage = document.getElementById('adminMessage');
const filterBtn = document.getElementById('filterBtn');
const clearFiltersBtn = document.getElementById('clearFiltersBtn');
const filterDesde = document.getElementById('filterDesde');
const filterHasta = document.getElementById('filterHasta');
const filterEmail = document.getElementById('filterEmail');

/* ---------- Helpers ---------- */
function getToken() { return localStorage.getItem(TOKEN_KEY); }
function setToken(t) { localStorage.setItem(TOKEN_KEY, t); }
function clearToken() { localStorage.removeItem(TOKEN_KEY); }

function showMessage(el, text, type = 'error') {
  el.className = `admin-message ${type}`;
  el.textContent = text;
  if (type === 'success') setTimeout(() => { el.className = 'admin-message'; el.textContent = ''; }, 3500);
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('es-ES', { year: 'numeric', month: '2-digit', day: '2-digit' });
  } catch { return iso; }
}
function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
  } catch { return iso; }
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- Auth flow ---------- */
async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 || res.status === 403) {
    clearToken();
    showLogin();
    throw new Error(body.error || 'Sesión inválida');
  }
  if (!res.ok) throw new Error(body.error || 'Error en la petición');
  return body;
}

async function tryAutoLogin() {
  const token = getToken();
  if (!token) { showLogin(); return; }
  try {
    const { user } = await apiFetch('/api/auth/me');
    if (user.role !== 'admin') {
      clearToken();
      showLogin();
      showMessage(loginMessage, 'Tu cuenta no tiene permisos de administrador.');
      return;
    }
    showDashboard(user);
  } catch {
    showLogin();
  }
}

function showLogin() {
  loginView.style.display = '';
  dashboardView.style.display = 'none';
}

function showDashboard(user) {
  loginView.style.display = 'none';
  dashboardView.style.display = '';
  adminUser.textContent = `👤 ${user.nombre} (${user.email})`;
  loadReservas();
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(loginForm).entries());
  loginBtn.disabled = true;
  loginBtn.textContent = 'Entrando…';
  loginMessage.className = 'admin-message';
  loginMessage.textContent = '';
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || 'No se pudo iniciar sesión');
    if (body.user.role !== 'admin') throw new Error('Esta cuenta no es administradora');
    setToken(body.token);
    showDashboard(body.user);
  } catch (err) {
    showMessage(loginMessage, `⚠️ ${err.message}`);
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = 'Entrar';
  }
});

logoutBtn.addEventListener('click', () => {
  clearToken();
  showLogin();
});

/* ---------- Dashboard ---------- */
async function loadReservas() {
  tbody.innerHTML = '<tr><td colspan="7" class="admin-empty">Cargando…</td></tr>';
  try {
    const qs = new URLSearchParams();
    if (filterDesde.value) qs.set('desde', filterDesde.value);
    if (filterHasta.value) qs.set('hasta', filterHasta.value);
    if (filterEmail.value) qs.set('email', filterEmail.value);
    const suffix = qs.toString() ? `?${qs}` : '';

    const { total, reservas } = await apiFetch(`/api/reservas${suffix}`);
    adminCount.textContent = `${total} reserva${total === 1 ? '' : 's'}`;
    renderReservas(reservas);
  } catch (err) {
    showMessage(adminMessage, `⚠️ ${err.message}`);
    tbody.innerHTML = `<tr><td colspan="7" class="admin-empty">No se pudieron cargar las reservas.</td></tr>`;
  }
}

function renderReservas(reservas) {
  if (!reservas.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="admin-empty">No hay reservas con estos filtros.</td></tr>`;
    return;
  }
  tbody.innerHTML = reservas.map((r) => `
    <tr data-id="${r._id}">
      <td>${escapeHtml(r.nombre)}</td>
      <td>${escapeHtml(r.email)}</td>
      <td>${formatDate(r.fecha)}</td>
      <td>${escapeHtml(r.hora)}</td>
      <td>${r.personas}</td>
      <td>${formatDateTime(r.createdAt)}</td>
      <td><button class="btn-danger" data-delete="${r._id}">Eliminar</button></td>
    </tr>
  `).join('');
}

tbody.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-delete]');
  if (!btn) return;
  const id = btn.getAttribute('data-delete');
  if (!confirm('¿Eliminar esta reserva? Esta acción no se puede deshacer.')) return;
  btn.disabled = true;
  btn.textContent = 'Eliminando…';
  try {
    await apiFetch(`/api/reservas/${id}`, { method: 'DELETE' });
    showMessage(adminMessage, 'Reserva eliminada.', 'success');
    loadReservas();
  } catch (err) {
    showMessage(adminMessage, `⚠️ ${err.message}`);
    btn.disabled = false;
    btn.textContent = 'Eliminar';
  }
});

filterBtn.addEventListener('click', loadReservas);
clearFiltersBtn.addEventListener('click', () => {
  filterDesde.value = '';
  filterHasta.value = '';
  filterEmail.value = '';
  loadReservas();
});

// Arranca
tryAutoLogin();
