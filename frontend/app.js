const API = 'http://localhost:8080/api/items';

// ── TOAST ────────────────────────────────────────────────────────────────────
function toast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ── HELPERS ──────────────────────────────────────────────────────────────────
function esc(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function typeTag(type) {
  return `<span class="tag tag-${type.toLowerCase()}">${type === 'Lost' ? '🔴' : '🟢'} ${type}</span>`;
}

function statusTag(s) {
  return `<span class="tag tag-${s.toLowerCase()}">${s === 'Active' ? '⏳' : '✅'} ${s}</span>`;
}

function fmtDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}

// ── INDEX: LOAD ITEMS ────────────────────────────────────────────────────────
async function loadItems() {
  const grid = document.getElementById('itemGrid');
  if (!grid) return;

  const search  = document.getElementById('searchInput')?.value.trim() || '';
  const typeF   = document.getElementById('typeFilter')?.value || '';
  const statusF = document.getElementById('statusFilter')?.value || '';

  let url = API + '?';
  if (search)  url += `search=${encodeURIComponent(search)}&`;
  if (typeF)   url += `type=${typeF}&`;
  if (statusF) url += `status=${statusF}&`;

  try {
    const res   = await fetch(url);
    const items = await res.json();

    // update hero stats
    updateHeroStats(items);

    const count = document.getElementById('itemCount');
    if (count) count.textContent = `${items.length} item${items.length !== 1 ? 's' : ''} found`;

    if (!items.length) {
      grid.innerHTML = `<div class="empty"><div class="empty-icon">🔍</div><p>No items match your search.</p></div>`;
      return;
    }

    grid.innerHTML = items.map(item => {
      const imgHtml = item.imageBase64
        ? `<img class="card-img" src="${item.imageBase64}" alt="${esc(item.title)}" loading="lazy"/>`
        : `<div class="card-img-placeholder">📦<span>No photo</span></div>`;

      return `
        <div class="card" id="card-${item.id}">
          ${imgHtml}
          <div class="card-body">
            <div class="card-tags">${typeTag(item.type)} ${statusTag(item.status)}</div>
            <h3>${esc(item.title)}</h3>
            <div class="card-meta">
              <span>📍 ${esc(item.location)}</span>
              <span>📅 ${fmtDate(item.createdAt)}</span>
            </div>
            <p class="card-desc">${esc(item.description)}</p>
            <div class="card-actions">
              <button class="btn btn-outline btn-sm" onclick='openModal(${JSON.stringify(item)})'>View Details</button>
              ${item.status === 'Active'
                ? `<button class="btn btn-success btn-sm" onclick="resolveItem('${item.id}')">Mark Resolved</button>`
                : ''}
              <button class="btn btn-danger btn-sm" onclick="deleteItem('${item.id}')">Delete</button>
            </div>
          </div>
        </div>`;
    }).join('');

  } catch {
    grid.innerHTML = `<div class="empty"><div class="empty-icon">⚠️</div><p>Could not connect to server.<br/>Make sure the backend is running on port 8080.</p></div>`;
  }
}

function updateHeroStats(items) {
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('heroTotal',    items.length);
  set('heroLost',     items.filter(i => i.type === 'Lost').length);
  set('heroFound',    items.filter(i => i.type === 'Found').length);
  set('heroResolved', items.filter(i => i.status === 'Resolved').length);
}

// ── MODAL ────────────────────────────────────────────────────────────────────
function openModal(item) {
  document.getElementById('modalTitle').textContent   = item.title;
  document.getElementById('modalDesc').textContent    = '📝 ' + item.description;
  document.getElementById('modalLoc').textContent     = '📍 ' + item.location;
  document.getElementById('modalContact').textContent = '📞 Contact: ' + item.contact;
  document.getElementById('modalDate').textContent    = '📅 ' + fmtDate(item.createdAt);

  const img = document.getElementById('modalImg');
  if (item.imageBase64) {
    img.src = item.imageBase64;
    img.style.display = 'block';
  } else {
    img.style.display = 'none';
  }

  document.getElementById('modalOverlay').classList.add('open');
}

function closeModal(e) {
  if (e.target === document.getElementById('modalOverlay')) closeModalDirect();
}

function closeModalDirect() {
  document.getElementById('modalOverlay')?.classList.remove('open');
}

// ── RESOLVE / DELETE ─────────────────────────────────────────────────────────
async function resolveItem(id) {
  try {
    await fetch(`${API}/${id}/resolve`, { method: 'PATCH' });
    toast('✅ Item marked as resolved.');
    loadItems();
  } catch { toast('Error updating item.'); }
}

async function deleteItem(id) {
  if (!confirm('Delete this item permanently?')) return;
  try {
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    toast('🗑️ Item deleted.');
    loadItems();
  } catch { toast('Error deleting item.'); }
}

// ── REPORT FORM ───────────────────────────────────────────────────────────────
function initReportForm() {
  const form = document.getElementById('reportForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title       = form.title.value.trim();
    const description = form.description.value.trim();
    const location    = form.location.value.trim();
    const contact     = form.contact.value.trim();
    const type        = form.type.value;

    if (!title || !description || !location || !contact) {
      toast('⚠️ Please fill in all required fields.'); return;
    }

    // Get image as base64 if provided
    let imageBase64 = null;
    const preview = document.getElementById('imgPreview');
    if (preview && preview.src && preview.src.startsWith('data:')) {
      imageBase64 = preview.src;
    }

    const data = { title, description, location, contact, type, imageBase64 };

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        toast('🎉 Item reported successfully!');
        form.reset();
        if (typeof removeImage === 'function') removeImage();
        setTimeout(() => window.location.href = 'index.html', 1200);
      } else {
        toast('Failed to submit. Try again.');
      }
    } catch {
      toast('⚠️ Cannot reach server. Is the backend running?');
    }
  });
}

// ── ANALYTICS ────────────────────────────────────────────────────────────────
async function loadAnalytics() {
  if (!document.getElementById('totalItems')) return;

  try {
    const res   = await fetch(API);
    const items = await res.json();

    const lost     = items.filter(i => i.type === 'Lost').length;
    const found    = items.filter(i => i.type === 'Found').length;
    const resolved = items.filter(i => i.status === 'Resolved').length;
    const active   = items.filter(i => i.status === 'Active').length;
    const total    = items.length;

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('totalItems', total); set('totalLost', lost); set('totalFound', found);
    set('totalResolved', resolved); set('totalActive', active);

    const pct = n => total ? Math.max(Math.round((n / total) * 100), n > 0 ? 8 : 0) : 0;
    const setBar = (id, p, c) => { const el = document.getElementById(id); if (el) { el.style.width = p + '%'; el.textContent = c; } };
    setBar('barLost',     pct(lost),     lost);
    setBar('barFound',    pct(found),    found);
    setBar('barResolved', pct(resolved), resolved);

    const tbody = document.getElementById('recentBody');
    if (tbody) {
      const recent = [...items].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);
      tbody.innerHTML = recent.map(i => `
        <tr>
          <td>${esc(i.title)}</td>
          <td>${typeTag(i.type)}</td>
          <td>${statusTag(i.status)}</td>
          <td>${esc(i.location)}</td>
          <td>${fmtDate(i.createdAt)}</td>
        </tr>`).join('');
    }
  } catch {
    document.querySelector('.stats-grid').innerHTML = `<p style="color:var(--text-muted);padding:20px">Could not load analytics. Make sure the backend is running.</p>`;
  }
}

// ── INIT ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadItems();
  initReportForm();
  loadAnalytics();

  document.getElementById('searchInput')?.addEventListener('input', loadItems);
  document.getElementById('typeFilter')?.addEventListener('change', loadItems);
  document.getElementById('statusFilter')?.addEventListener('change', loadItems);

  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModalDirect(); });
});
