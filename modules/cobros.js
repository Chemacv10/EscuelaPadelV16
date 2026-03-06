/**
 * ============================================================
 * cobros.js — Módulo de Gestión de Cobros
 * Escuela de Pádel v14+
 * ============================================================
 */

/* ── Estado global ── */
let mesActual = new Date(); // Date objeto para navegar por meses
let tipoSeleccionado = 'mensual';
let alumnoActual = null; // alumno para el que se abre el modal

/* ─────────────────────────────────────────
   INIT
───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Nombre escuela
  const db = loadDB();
  if (db.config && db.config.nombreEscuela) {
    document.getElementById('schoolName').textContent = db.config.nombreEscuela;
  }
  // Fecha hoy en el modal
  document.getElementById('pagoFecha').value = hoy();
  // Renderizar
  renderCobros();
});

/* ─────────────────────────────────────────
   NAVEGACIÓN POR MES
───────────────────────────────────────── */
function cambiarMes(delta) {
  mesActual = new Date(mesActual.getFullYear(), mesActual.getMonth() + delta, 1);
  renderCobros();
}

function mesKey() {
  // Devuelve 'YYYY-MM'
  const y = mesActual.getFullYear();
  const m = String(mesActual.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function mesNombre() {
  return mesActual.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
}

function hoy() {
  return new Date().toISOString().slice(0, 10);
}

/* ─────────────────────────────────────────
   RENDER PRINCIPAL
───────────────────────────────────────── */
function renderCobros() {
  const db = loadDB();
  const mk = mesKey();

  // Label mes
  document.getElementById('mesLabel').textContent =
    mesNombre().replace(/^\w/, c => c.toUpperCase());

  // Grupos ordenados alfabéticamente + filtro por nombre de grupo
  const filtroBusGrupo = (document.getElementById('buscarGrupo')?.value || '').toLowerCase().trim();
  const filtroBusAlumno = (document.getElementById('buscarAlumno')?.value || '').toLowerCase().trim();

  let grupos = [...db.grupos].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, 'es')
  );
  if (filtroBusGrupo) {
    grupos = grupos.filter(g => g.nombre.toLowerCase().includes(filtroBusGrupo));
  }

  // Calcular resumen del mes
  let cobrado = 0;
  let totalEsperado = 0;

  grupos.forEach(g => {
    const alumnos = db.alumnos.filter(a => a.grupoId === g.id);
    alumnos.forEach(al => {
      const pago = getPagoMes(db, al.id, mk);
      const cuota = g.cuota || 0;
      totalEsperado += cuota;
      if (pago) cobrado += pago.importe;
    });
  });

  const pendiente = Math.max(0, totalEsperado - cobrado);
  document.getElementById('totalCobrado').textContent  = `€ ${cobrado.toFixed(0)}`;
  document.getElementById('totalPendiente').textContent = `€ ${pendiente.toFixed(0)}`;
  document.getElementById('totalMes').textContent       = `€ ${totalEsperado.toFixed(0)}`;

  // Renderizar grupos
  const lista = document.getElementById('listaGrupos');

  if (grupos.length === 0) {
    lista.innerHTML = `<div class="sin-datos">
      No hay grupos creados aún.<br>Ve a <a href="grupos.html">Grupos</a> para empezar.
    </div>`;
    return;
  }

  lista.innerHTML = grupos.map(g => renderGrupoBlock(db, g, mk, filtroBusAlumno)).join('');
}

function renderGrupoBlock(db, grupo, mk, filtroBusAlumno) {
  let alumnos = db.alumnos
    .filter(a => a.grupoId === grupo.id)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  if (filtroBusAlumno) {
    alumnos = alumnos.filter(a => a.nombre.toLowerCase().includes(filtroBusAlumno));
  }

  // Si hay filtro de alumno y no quedan alumnos en este grupo, ocultar el bloque
  if (filtroBusAlumno && alumnos.length === 0) return '';

  if (alumnos.length === 0) {
    return `<div class="grupo-block">
      <div class="grupo-header" onclick="toggleGrupo('g_${grupo.id}')">
        <div>
          <div class="grupo-nombre">${escHtml(grupo.nombre)}</div>
          <div class="grupo-stats">Sin alumnos</div>
        </div>
        <div class="grupo-cuota">€ ${grupo.cuota || '—'} / mes</div>
      </div>
      <div class="grupo-body" id="g_${grupo.id}">
        <div class="sin-datos" style="padding:14px;">No hay alumnos en este grupo.</div>
      </div>
    </div>`;
  }

  let pagados = 0;
  const filasAlumnos = alumnos.map(al => {
    const pago = getPagoMes(db, al.id, mk);
    if (pago) pagados++;
    return renderAlumnoRow(al, pago, grupo, mk);
  }).join('');

  const pendientes = alumnos.length - pagados;

  return `<div class="grupo-block">
    <div class="grupo-header" onclick="toggleGrupo('g_${grupo.id}')">
      <div>
        <div class="grupo-nombre">${escHtml(grupo.nombre)}</div>
        <div class="grupo-stats">${alumnos.length} alumnos · ${pagados} pagados · ${pendientes} pendiente${pendientes !== 1 ? 's' : ''}</div>
      </div>
      <div class="grupo-cuota">€ ${grupo.cuota || '—'} / mes</div>
    </div>
    <div class="grupo-body" id="g_${grupo.id}">
      ${filasAlumnos}
    </div>
  </div>`;
}

function renderAlumnoRow(alumno, pago, grupo, mk) {
  const iniciales = alumno.nombre.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
  const avatarHtml = alumno.avatar
    ? `<img src="${alumno.avatar}" alt="">`
    : iniciales;

  // Detectar deuda anterior
  const db = loadDB();
  const meses = ultimos3Meses(mk);
  const tieneDeuda = meses.some(m => {
    const p = getPagoMes(db, alumno.id, m);
    return !p;
  });

  let badgeHtml = '';
  let subHtml   = '';

  if (pago) {
    const fechaStr = formatFecha(pago.fecha);
    if (pago.tipo === 'mensual') {
      badgeHtml = `<span class="badge badge-pagado" onclick="abrirEditar('${pago.id}','${alumno.id}')">✓ Pagado</span>`;
      subHtml   = `Pagó el ${fechaStr} · ${pago.formaPago}`;
    } else if (pago.tipo === 'bono') {
      const rest = (pago.bonoTotal || 0) - (pago.bonoUsadas || 0);
      badgeHtml = `<span class="badge badge-bono" onclick="abrirEditar('${pago.id}','${alumno.id}')">🎟 Bono</span>`;
      subHtml   = `Bono ${pago.bonoTotal} clases · ${rest} restantes`;
    } else if (pago.tipo === 'libre') {
      badgeHtml = `<span class="badge badge-libre" onclick="abrirEditar('${pago.id}','${alumno.id}')">€ Libre</span>`;
      subHtml   = `€ ${pago.importe} · ${fechaStr} · ${pago.formaPago}`;
    } else if (pago.tipo === 'matricula') {
      badgeHtml = `<span class="badge badge-matricula" onclick="abrirEditar('${pago.id}','${alumno.id}')">📋 Matrícula</span>`;
      subHtml   = `€ ${pago.importe} · ${fechaStr}`;
    }
  } else {
    badgeHtml = `<button class="btn-registrar" onclick="abrirRegistrar('${alumno.id}','${grupo.id}')">＋ Registrar</button>`;
    subHtml   = tieneDeuda
      ? `<span class="deuda">⚠️ Tiene meses sin registrar</span>`
      : 'Sin registrar este mes';
  }

  return `<div class="alumno-row">
    <div class="alumno-avatar" onclick="abrirHistorial('${alumno.id}')" style="cursor:pointer">${avatarHtml}</div>
    <div class="alumno-info" onclick="abrirHistorial('${alumno.id}')" style="cursor:pointer">
      <div class="alumno-nombre">${escHtml(alumno.nombre)}</div>
      <div class="alumno-sub ${tieneDeuda && !pago ? 'deuda' : ''}">${subHtml}</div>
    </div>
    ${badgeHtml}
  </div>`;
}

/* ─────────────────────────────────────────
   HELPERS DE DATOS
───────────────────────────────────────── */
function getPagoMes(db, alumnoId, mk) {
  if (!db.cobros) return null;
  return db.cobros.find(c => c.alumnoId === alumnoId && c.mes === mk) || null;
}

function ultimos3Meses(mk) {
  // Devuelve los 3 meses anteriores a mk en formato YYYY-MM
  const [y, m] = mk.split('-').map(Number);
  return [1, 2, 3].map(i => {
    const d = new Date(y, m - 1 - i, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
}

function formatFecha(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-');
  return `${parseInt(d)} ${['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'][parseInt(m)-1]}`;
}

function formatMesLabel(mk) {
  const [y, m] = mk.split('-');
  const meses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                 'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  return `${meses[parseInt(m)-1]} ${y}`;
}

/* ─────────────────────────────────────────
   TOGGLE GRUPO
───────────────────────────────────────── */
function toggleGrupo(id) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('collapsed');
}

/* ─────────────────────────────────────────
   MODAL REGISTRAR PAGO
───────────────────────────────────────── */
function abrirRegistrar(alumnoId, grupoId) {
  const db = loadDB();
  const alumno = db.alumnos.find(a => a.id === alumnoId);
  const grupo  = db.grupos.find(g => g.id === grupoId);
  if (!alumno) return;

  alumnoActual = alumnoId;

  document.getElementById('pagoId').value        = '';
  document.getElementById('pagoAlumnoId').value  = alumnoId;
  document.getElementById('pagoFecha').value     = hoy();
  document.getElementById('pagoImporte').value   = grupo?.cuota || '';
  document.getElementById('pagoForma').value     = 'Efectivo';
  document.getElementById('pagoNotas').value     = '';
  document.getElementById('bonoTotal').value     = 10;
  document.getElementById('bonoUsadas').value    = 0;
  document.getElementById('btnEliminarPago').style.display = 'none';
  document.getElementById('modalPagoTitle').textContent = `💳 Registrar Pago — ${alumno.nombre}`;

  selTipoByValue('mensual');
  abrirModal('modalPago');
}

function abrirEditar(pagoId, alumnoId) {
  const db = loadDB();
  const pago   = db.cobros?.find(c => c.id === pagoId);
  const alumno = db.alumnos.find(a => a.id === alumnoId);
  if (!pago || !alumno) return;

  alumnoActual = alumnoId;

  document.getElementById('pagoId').value        = pagoId;
  document.getElementById('pagoAlumnoId').value  = alumnoId;
  document.getElementById('pagoFecha').value     = pago.fecha;
  document.getElementById('pagoImporte').value   = pago.importe;
  document.getElementById('pagoForma').value     = pago.formaPago;
  document.getElementById('pagoNotas').value     = pago.notas || '';
  document.getElementById('bonoTotal').value     = pago.bonoTotal || 10;
  document.getElementById('bonoUsadas').value    = pago.bonoUsadas || 0;
  document.getElementById('btnEliminarPago').style.display = 'block';
  document.getElementById('modalPagoTitle').textContent = `✏️ Editar Pago — ${alumno.nombre}`;

  selTipoByValue(pago.tipo);
  abrirModal('modalPago');
}

function selTipo(btn) {
  document.querySelectorAll('.tipo-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  tipoSeleccionado = btn.dataset.tipo;
  document.getElementById('bonoExtra').classList.toggle('visible', tipoSeleccionado === 'bono');
}

function selTipoByValue(tipo) {
  tipoSeleccionado = tipo;
  document.querySelectorAll('.tipo-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tipo === tipo);
  });
  document.getElementById('bonoExtra').classList.toggle('visible', tipo === 'bono');
}

/* ─────────────────────────────────────────
   GUARDAR PAGO
───────────────────────────────────────── */
function guardarPago() {
  const alumnoId = document.getElementById('pagoAlumnoId').value;
  const pagoId   = document.getElementById('pagoId').value;
  const importe  = parseFloat(document.getElementById('pagoImporte').value);
  const fecha    = document.getElementById('pagoFecha').value;
  const forma    = document.getElementById('pagoForma').value;
  const notas    = document.getElementById('pagoNotas').value.trim();

  if (!alumnoId || isNaN(importe) || !fecha) {
    mostrarToast('⚠️ Rellena importe y fecha');
    return;
  }

  const db = loadDB();
  if (!db.cobros) db.cobros = [];

  const mk = mesKey();

  // Si es mensual, solo puede haber un pago por mes/alumno — eliminar el anterior si es edición
  if (pagoId) {
    db.cobros = db.cobros.filter(c => c.id !== pagoId);
  } else if (tipoSeleccionado === 'mensual') {
    // Verificar duplicado
    const existe = db.cobros.find(c => c.alumnoId === alumnoId && c.mes === mk && c.tipo === 'mensual');
    if (existe) {
      mostrarToast('⚠️ Ya hay un pago mensual registrado para este alumno en este mes');
      return;
    }
  }

  const nuevoPago = {
    id:        pagoId || generarId('cob'),
    alumnoId,
    tipo:      tipoSeleccionado,
    mes:       null,
    importe,
    formaPago: forma,
    fecha,
    notas,
    creadoEn:  pagoId ? undefined : new Date().toISOString()
  };

  // El mes se calcula SIEMPRE desde la fecha del pago, no desde la vista
  if (tipoSeleccionado === 'mensual' || tipoSeleccionado === 'bono') {
    const [fy, fm] = fecha.split('-');
    nuevoPago.mes = `${fy}-${fm}`;
  }

  if (tipoSeleccionado === 'bono') {
    nuevoPago.bonoTotal  = parseInt(document.getElementById('bonoTotal').value) || 10;
    nuevoPago.bonoUsadas = parseInt(document.getElementById('bonoUsadas').value) || 0;
  }

  db.cobros.push(nuevoPago);
  saveDB(db);
  cerrarModal('modalPago');
  renderCobros();
  mostrarToast('✅ Pago guardado');
}

/* ─────────────────────────────────────────
   ELIMINAR PAGO
───────────────────────────────────────── */
function eliminarPago() {
  const pagoId = document.getElementById('pagoId').value;
  if (!pagoId) return;

  confirmar(
    '¿Eliminar este pago?',
    'Esta acción no se puede deshacer.',
    () => {
      const db = loadDB();
      db.cobros = (db.cobros || []).filter(c => c.id !== pagoId);
      saveDB(db);
      cerrarModal('modalPago');
      renderCobros();
      mostrarToast('🗑 Pago eliminado');
    }
  );
}

/* ─────────────────────────────────────────
   MODAL HISTORIAL ALUMNO
───────────────────────────────────────── */
function abrirHistorial(alumnoId) {
  const db     = loadDB();
  const alumno = db.alumnos.find(a => a.id === alumnoId);
  if (!alumno) return;

  const cobros = (db.cobros || [])
    .filter(c => c.alumnoId === alumnoId)
    .sort((a, b) => (b.mes || b.fecha || '').localeCompare(a.mes || a.fecha || ''));

  document.getElementById('modalHistTitle').textContent = `📋 Historial — ${alumno.nombre}`;

  if (cobros.length === 0) {
    document.getElementById('historialContent').innerHTML =
      `<div class="sin-datos">Sin pagos registrados.</div>`;
  } else {
    document.getElementById('historialContent').innerHTML = cobros.map(c => {
      const tipoIco = { mensual: '📅', bono: '🎟', libre: '€', matricula: '📋' }[c.tipo] || '💰';
      const badgeClass = {
        mensual: 'badge-pagado', bono: 'badge-bono',
        libre: 'badge-libre', matricula: 'badge-matricula'
      }[c.tipo] || 'badge-pagado';
      const mesLabel = c.mes ? formatMesLabel(c.mes) : formatFecha(c.fecha);
      const bonoInfo = c.tipo === 'bono'
        ? `<br><span style="font-size:0.65rem;color:#7a90a8;">Bono ${c.bonoTotal} clases · ${c.bonoTotal - c.bonoUsadas} restantes</span>`
        : '';
      return `<div class="historial-item">
        <span class="hist-ico">${tipoIco}</span>
        <div style="flex:1">
          <div class="hist-mes">${mesLabel}</div>
          <div class="hist-forma">${c.formaPago} · ${formatFecha(c.fecha)}${c.notas ? ' · ' + escHtml(c.notas) : ''}${bonoInfo}</div>
        </div>
        <div style="text-align:right">
          <div class="hist-importe">€ ${c.importe}</div>
          <span class="badge ${badgeClass}" style="font-size:0.58rem;padding:2px 7px;">${c.tipo}</span>
        </div>
      </div>`;
    }).join('');
  }

  abrirModal('modalHistorial');
}

/* ─────────────────────────────────────────
   HELPERS MODAL
───────────────────────────────────────── */
function abrirModal(id) {
  document.getElementById(id).classList.add('open');
}
function cerrarModal(id) {
  document.getElementById(id).classList.remove('open');
}

// Cerrar modal al tocar el overlay
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

/* ─────────────────────────────────────────
   TOAST
───────────────────────────────────────── */
function mostrarToast(msg) {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.style.cssText = `
      position:fixed;bottom:90px;left:50%;transform:translateX(-50%);
      background:#1a2332;color:#fff;padding:10px 20px;border-radius:20px;
      font-size:0.82rem;font-weight:600;z-index:9999;
      opacity:0;transition:opacity 0.3s;pointer-events:none;white-space:nowrap;
    `;
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.style.opacity = '0'; }, 2500);
}
