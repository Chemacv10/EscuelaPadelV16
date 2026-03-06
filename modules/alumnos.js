/**
 * ============================================================
 * MÓDULO ALUMNOS – Chema Pádel V2
 * Gestión completa: crear, editar, eliminar, buscar.
 * Relación bidireccional con Grupos via store.js.
 * ============================================================
 */

// ── Estado del módulo ────────────────────────────────────────
let editandoId = null;   // ID del alumno en edición (null = nuevo)

// ── Referencias DOM ──────────────────────────────────────────
const modalOverlay = document.getElementById('modalOverlay');
const searchInput  = document.getElementById('searchInput');

// ── Toast ─────────────────────────────────────────────────────
const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(msg, tipo = 'toast-success') {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.className = `show ${tipo}`;
  toastTimer = setTimeout(() => { toastEl.className = ''; }, 2800);
}

// ── Modal ─────────────────────────────────────────────────────
function abrirModal(alumnoId = null) {
  editandoId = alumnoId;

  // Rellenar selector de grupos
  const db = loadDB();
  const selectGrupo = document.getElementById('fGrupo');
  selectGrupo.innerHTML = '<option value="">Sin grupo</option>';
  db.grupos.forEach(g => {
    selectGrupo.innerHTML += `<option value="${g.id}">${escHtml(g.nombre)}</option>`;
  });

  if (alumnoId) {
    // Modo edición
    const alumno = getAlumnoPorId(db, alumnoId);
    if (!alumno) return;
    document.getElementById('modalTitle').textContent  = 'Editar Alumno';
    document.getElementById('btnGuardar').textContent  = 'Guardar cambios';
    document.getElementById('fNombre').value    = alumno.nombre;
    document.getElementById('fNivel').value     = alumno.nivel;
    document.getElementById('fGrupo').value     = alumno.grupoId || '';
    document.getElementById('fTelefono').value  = alumno.telefono || '';
    document.getElementById('fEmail').value     = alumno.email || '';
    document.getElementById('fFechaNac').value  = alumno.fechaNac || '';
    setAvatarPreview(alumno.avatar || '');
  } else {
    // Modo nuevo
    document.getElementById('modalTitle').textContent = 'Nuevo Alumno';
    document.getElementById('btnGuardar').textContent = 'Guardar alumno';
    document.getElementById('fNombre').value    = '';
    document.getElementById('fNivel').value     = 'Principiante';
    document.getElementById('fGrupo').value     = '';
    document.getElementById('fTelefono').value  = '';
    document.getElementById('fEmail').value     = '';
    document.getElementById('fFechaNac').value  = '';
    setAvatarPreview('');
  }

  modalOverlay.classList.add('open');
  setTimeout(() => document.getElementById('fNombre').focus(), 300);
}

function cerrarModal() {
  modalOverlay.classList.remove('open');
  editandoId = null;
}

function cerrarModalOverlay(e) {
  if (e.target === modalOverlay) cerrarModal();
}

// Enter en nombre → guardar
document.getElementById('fNombre').addEventListener('keydown', e => {
  if (e.key === 'Enter') guardarAlumno();
});

// ── Guardar (crear o editar) ──────────────────────────────────
function guardarAlumno() {
  const nombre   = document.getElementById('fNombre').value.trim();
  const nivel    = document.getElementById('fNivel').value;
  const grupoId  = document.getElementById('fGrupo').value || null;
  const telefono = document.getElementById('fTelefono').value.trim();
  const email    = document.getElementById('fEmail').value.trim();
  const fechaNac = document.getElementById('fFechaNac').value;
  const avatar   = document.getElementById('fAvatar').value;

  // Validaciones
  if (!nombre) {
    showToast('⚠️ El nombre es obligatorio', 'toast-error');
    document.getElementById('fNombre').focus();
    return;
  }

  let db = loadDB();

  // Comprobar duplicado (excluir al propio si estamos editando)
  const duplicado = db.alumnos.some(a =>
    a.nombre.toLowerCase() === nombre.toLowerCase() && a.id !== editandoId
  );
  if (duplicado) {
    showToast('⚠️ Ya existe un alumno con ese nombre', 'toast-error');
    document.getElementById('fNombre').focus();
    return;
  }

  if (editandoId) {
    // ── EDITAR ──
    const alumno = getAlumnoPorId(db, editandoId);
    if (!alumno) return;

    alumno.nombre   = nombre;
    alumno.nivel    = nivel;
    alumno.telefono = telefono;
    alumno.email    = email;
    alumno.fechaNac = fechaNac;
    alumno.avatar   = avatar;

    // Reasignar grupo si cambió
    if (alumno.grupoId !== grupoId) {
      db = asignarAlumnoAGrupo(db, editandoId, grupoId);
    }

    saveDB(db);
    showToast(`✅ ${nombre} actualizado`);

  } else {
    // ── CREAR ──
    const nuevoAlumno = {
      id:       generarId('alu'),
      nombre,
      nivel,
      telefono,
      email,
      fechaNac,
      avatar,
      grupoId:  null,
      creadoEn: new Date().toISOString()
    };

    db.alumnos.push(nuevoAlumno);

    // Asignar grupo si se seleccionó
    if (grupoId) {
      db = asignarAlumnoAGrupo(db, nuevoAlumno.id, grupoId);
    }

    saveDB(db);
    showToast(`✅ ${nombre} añadido`);
  }

  cerrarModal();
  renderLista();
}

// ── Eliminar alumno ──────────────────────────────────────────
function eliminarAlumno(id) {
  const db = loadDB();
  const alumno = getAlumnoPorId(db, id);
  if (!alumno) return;
  confirmar(
    `¿Eliminar a "${alumno.nombre}"?`,
    'Se eliminará de su grupo si está asignado.',
    () => {
      const db2 = loadDB();
      const dbActualizado = eliminarAlumnoDeDB(db2, id);
      saveDB(dbActualizado);
      showToast(`🗑️ ${alumno.nombre} eliminado`);
      renderLista();
    }
  );
}

// ── Expandir/colapsar card ───────────────────────────────────
function toggleCard(id) {
  const card = document.querySelector(`.item-card[data-id="${id}"]`);
  if (!card) return;
  // Cerrar otras abiertas
  document.querySelectorAll('.item-card.expanded').forEach(c => {
    if (c !== card) c.classList.remove('expanded');
  });
  card.classList.toggle('expanded');
}

// ── Render de la lista ───────────────────────────────────────
function renderLista() {
  const db     = loadDB();
  const filtro = searchInput.value.trim().toLowerCase();
  const lista  = document.getElementById('listaAlumnos');

  let alumnos = [...db.alumnos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  // Filtrado
  if (filtro) {
    alumnos = alumnos.filter(a => {
      const grupo = a.grupoId ? getGrupoPorId(db, a.grupoId) : null;
      const nombreGrupo = grupo ? grupo.nombre.toLowerCase() : '';
      return a.nombre.toLowerCase().includes(filtro) || nombreGrupo.includes(filtro);
    });
  }

  // Contador
  document.getElementById('sectionCount').textContent =
    `${db.alumnos.length} alumno${db.alumnos.length !== 1 ? 's' : ''}`;

  if (db.alumnos.length === 0) {
    lista.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">👤</div>
        <p>Aún no hay alumnos.<br>Pulsa <strong>＋</strong> para añadir el primero.</p>
      </div>`;
    return;
  }

  if (alumnos.length === 0 && filtro) {
    lista.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🔍</div>
        <p>No hay alumnos que coincidan<br>con "<strong>${escHtml(filtro)}</strong>"</p>
      </div>`;
    return;
  }

  lista.innerHTML = alumnos.map(a => {
    const grupo = a.grupoId ? getGrupoPorId(db, a.grupoId) : null;
    const { iniciales, color } = avatarIniciales(a.nombre);
    const avatarHtml = a.avatar
      ? `<div class="avatar avatar-emoji">${a.avatar}</div>`
      : `<div class="avatar" style="background:${color}">${iniciales}</div>`;

    const edad = a.fechaNac ? calcularEdad(a.fechaNac) : null;

    return `
      <div class="item-card" data-id="${a.id}">
        <!-- Fila compacta -->
        <div class="card-compact" onclick="toggleCard('${a.id}')">
          ${avatarHtml}
          <div class="card-info">
            <div class="card-name">${escHtml(a.nombre)}</div>
            <div class="card-meta">
              <span class="badge badge-${a.nivel.toLowerCase()}">${a.nivel}</span>
              ${grupo ? `<span>· ${escHtml(grupo.nombre)}</span>` : '<span style="color:var(--gris-4)">· Sin grupo</span>'}
            </div>
          </div>
          <span class="chevron">▾</span>
        </div>

        <!-- Panel expandido -->
        <div class="card-expanded">
          <div class="card-fields">
            <div class="field-item">
              <span class="field-label">Teléfono</span>
              <span class="field-value">${a.telefono ? `<a href="tel:${escHtml(a.telefono)}" style="color:var(--verde)">${escHtml(a.telefono)}</a>` : '—'}</span>
            </div>
            <div class="field-item">
              <span class="field-label">Email</span>
              <span class="field-value">${a.email ? escHtml(a.email) : '—'}</span>
            </div>
            <div class="field-item">
              <span class="field-label">Edad</span>
              <span class="field-value">${edad !== null ? `${edad} años` : '—'}</span>
            </div>
            <div class="field-item">
              <span class="field-label">Grupo</span>
              <span class="field-value">${grupo ? escHtml(grupo.nombre) : 'Sin grupo'}</span>
            </div>
          </div>
          <div class="card-actions">
            <button class="btn btn-secondary btn-sm" onclick="abrirModal('${a.id}')">✏️ Editar</button>
            <button class="btn btn-danger-ghost btn-sm" onclick="eliminarAlumno('${a.id}')">🗑️ Eliminar</button>
          </div>
          ${renderBloqueCobrosAlumno(db, a)}
        </div>
      </div>`;
  }).join('');
}

// ── Calcular edad ────────────────────────────────────────────
function calcularEdad(fechaNac) {
  const hoy   = new Date();
  const nac   = new Date(fechaNac);
  let edad    = hoy.getFullYear() - nac.getFullYear();
  const m     = hoy.getMonth() - nac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
  return edad;
}

// ── Avatar: foto ─────────────────────────────────────────────
function setAvatarPreview(src) {
  const img  = document.getElementById('avatarPreviewImg');
  const txt  = document.getElementById('avatarPreviewText');
  const btn  = document.getElementById('btnQuitarFoto');
  document.getElementById('fAvatar').value = src;
  if (src && src.startsWith('data:') || src && src.startsWith('http')) {
    img.src = src; img.style.display = 'block';
    txt.style.display = 'none'; btn.style.display = 'inline-flex';
  } else {
    img.style.display = 'none'; img.src = '';
    txt.style.display = ''; btn.style.display = 'none';
  }
}

function onFotoSeleccionada(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => setAvatarPreview(ev.target.result);
  reader.readAsDataURL(file);
  e.target.value = '';
}

function abrirUrlFoto() {
  const url = prompt('Introduce la URL de la imagen:');
  if (url && url.startsWith('http')) setAvatarPreview(url);
  else if (url) showToast('⚠️ La URL debe empezar por http', 'toast-error');
}

function quitarFoto() { setAvatarPreview(''); }

// ── Nuevo grupo inline desde formulario alumno ───────────────
function toggleNuevoGrupoInline() {
  const panel = document.getElementById('nuevoGrupoInline');
  const visible = panel.style.display !== 'none';
  panel.style.display = visible ? 'none' : 'block';
  if (!visible) setTimeout(() => document.getElementById('fNuevoGrupoNombre').focus(), 50);
}

function crearGrupoInline() {
  const nombre = document.getElementById('fNuevoGrupoNombre').value.trim();
  const nivel  = document.getElementById('fNuevoGrupoNivel').value;

  if (!nombre) {
    showToast('⚠️ El nombre del grupo es obligatorio', 'toast-error');
    document.getElementById('fNuevoGrupoNombre').focus();
    return;
  }

  const db = loadDB();
  const duplicado = db.grupos.some(g => g.nombre.toLowerCase() === nombre.toLowerCase());
  if (duplicado) {
    showToast('⚠️ Ya existe un grupo con ese nombre', 'toast-error');
    return;
  }

  const nuevoGrupo = {
    id:       generarId('grp'),
    nombre,
    nivel,
    pista:    1,
    alumnos:  [],
    creadoEn: new Date().toISOString()
  };
  db.grupos.push(nuevoGrupo);
  saveDB(db);

  // Añadir al select y seleccionarlo automáticamente
  const sel = document.getElementById('fGrupo');
  const opt = document.createElement('option');
  opt.value = nuevoGrupo.id;
  opt.textContent = nombre;
  sel.appendChild(opt);
  sel.value = nuevoGrupo.id;

  // Cerrar el panel y limpiar
  document.getElementById('nuevoGrupoInline').style.display = 'none';
  document.getElementById('fNuevoGrupoNombre').value = '';

  showToast(`✅ Grupo "${nombre}" creado y seleccionado`);
}

// Intro en el campo de nombre del grupo inline
document.getElementById('fNuevoGrupoNombre')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') crearGrupoInline();
  if (e.key === 'Escape') toggleNuevoGrupoInline();
});

// ── Inicializar ───────────────────────────────────────────────
renderLista();

// ── Bloque cobros en ficha alumno ─────────────────────────────
function renderBloqueCobrosAlumno(db, alumno) {
  if (!db.cobros || db.cobros.length === 0) {
    return `<div style="margin-top:10px;padding:10px 14px;background:#f0f5fb;border-radius:10px;font-size:0.75rem;color:#7a90a8;text-align:center;">
      💰 Sin cobros registrados · <a href="cobros.html" style="color:var(--azul)">Ir a Cobros</a>
    </div>`;
  }

  const hoy = new Date();
  const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth()+1).padStart(2,'0')}`;

  // Estado mes actual
  const pagoMes = db.cobros.find(c => c.alumnoId === alumno.id && c.mes === mesActual);

  // Últimos 4 pagos
  const historial = db.cobros
    .filter(c => c.alumnoId === alumno.id)
    .sort((a,b) => (b.mes || b.fecha || '').localeCompare(a.mes || a.fecha || ''))
    .slice(0, 4);

  const meses = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  const formatMes = mk => {
    if (!mk) return '—';
    const [y, m] = mk.split('-');
    return `${meses[parseInt(m)-1]} ${y}`;
  };
  const formatD = iso => {
    if (!iso) return '';
    const [,m,d] = iso.split('-');
    return `${parseInt(d)} ${meses[parseInt(m)-1]}`;
  };

  const badgeMes = pagoMes
    ? `<span style="padding:3px 9px;border-radius:12px;font-size:0.65rem;font-weight:700;background:#eaf6f0;color:#3d9970;">✓ Pagado</span>`
    : `<span style="padding:3px 9px;border-radius:12px;font-size:0.65rem;font-weight:700;background:#fff0f0;color:#e05c5c;">⏳ Pendiente</span>`;

  const filasMes = historial.map(c => {
    const tipoIco = { mensual:'📅', bono:'🎟', libre:'€', matricula:'📋' }[c.tipo] || '💰';
    return `<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #f0f5fb;">
      <span style="font-size:0.9rem">${tipoIco}</span>
      <span style="flex:1;font-size:0.76rem;font-weight:700;">${formatMes(c.mes)}</span>
      <span style="font-size:0.76rem;color:#3d9970;font-weight:800;">€ ${c.importe}</span>
      <span style="font-size:0.64rem;color:#7a90a8;">${c.formaPago} · ${formatD(c.fecha)}</span>
    </div>`;
  }).join('');

  return `<div style="margin-top:12px;border-top:1px solid #e8f0f7;padding-top:12px;">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
      <span style="font-size:0.68rem;font-weight:700;color:#7a90a8;text-transform:uppercase;letter-spacing:.05em;">💰 Cobros</span>
      <a href="cobros.html" style="font-size:0.68rem;color:var(--azul);font-weight:700;text-decoration:none;">Ver todos →</a>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0 10px;border-bottom:1px solid #e8f0f7;margin-bottom:8px;">
      <div>
        <div style="font-size:0.80rem;font-weight:700;">${formatMes(mesActual)}</div>
        <div style="font-size:0.66rem;color:#7a90a8;">Mes actual</div>
      </div>
      ${badgeMes}
    </div>
    ${filasMes || '<div style="font-size:0.74rem;color:#7a90a8;text-align:center;padding:6px 0;">Sin historial</div>'}
  </div>`;
}
