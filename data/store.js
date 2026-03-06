/**
 * ============================================================
 * CHEMA PÁDEL – store.js  v1.3
 * Base de datos central compartida por todos los módulos.
 * Arquitectura: localStorage con validaciones y helpers.
 * Incluye: modal de confirmación genérico reutilizable.
 * ============================================================
 */

const DB_KEY     = 'chemaPadelDB';
const DB_VERSION = '2.1';

const defaultDB = {
  version:    DB_VERSION,
  alumnos:    [],
  grupos:     [],
  ejercicios: [],
  clases:     [],
  torneos:    [],
  cobros:     []
  /*
   * Estructura de cada cobro:
   * {
   *   id,           // generarId('cob')
   *   alumnoId,     // referencia al alumno
   *   tipo,         // 'mensual' | 'bono' | 'libre' | 'matricula'
   *   mes,          // 'YYYY-MM' para mensual/null para bono/libre/matricula
   *   importe,      // número
   *   formaPago,    // 'Efectivo' | 'Transferencia' | 'Bizum' | 'Tarjeta' | 'Otro'
   *   fecha,        // 'YYYY-MM-DD'
   *   notas,        // string
   *   // Solo para tipo 'bono':
   *   bonoTotal,    // número total de clases del bono
   *   bonoUsadas,   // número de clases usadas
   *   creadoEn
   * }
   */
};

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return JSON.parse(JSON.stringify(defaultDB));
    const db = JSON.parse(raw);
    return { ...defaultDB, ...db };
  } catch (e) {
    console.error('[store] Error al cargar DB:', e);
    return JSON.parse(JSON.stringify(defaultDB));
  }
}

function saveDB(db) {
  try {
    db.version = DB_VERSION;
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return true;
  } catch (e) {
    console.error('[store] Error al guardar DB:', e);
    return false;
  }
}

function generarId(prefijo = 'id') {
  return `${prefijo}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function getGrupoPorId(db, id) {
  return db.grupos.find(g => g.id === id) || null;
}

function getAlumnosPorGrupo(db, grupoId) {
  const grupo = getGrupoPorId(db, grupoId);
  if (!grupo) return [];
  return db.alumnos.filter(a => grupo.alumnos.includes(a.id));
}

function getAlumnoPorId(db, id) {
  return db.alumnos.find(a => a.id === id) || null;
}

function asignarAlumnoAGrupo(db, alumnoId, nuevoGrupoId) {
  const alumno = getAlumnoPorId(db, alumnoId);
  if (!alumno) return db;
  if (alumno.grupoId) {
    const grupoAnterior = getGrupoPorId(db, alumno.grupoId);
    if (grupoAnterior) {
      grupoAnterior.alumnos = grupoAnterior.alumnos.filter(id => id !== alumnoId);
    }
  }
  alumno.grupoId = nuevoGrupoId;
  if (nuevoGrupoId) {
    const nuevoGrupo = getGrupoPorId(db, nuevoGrupoId);
    if (nuevoGrupo && !nuevoGrupo.alumnos.includes(alumnoId)) {
      nuevoGrupo.alumnos.push(alumnoId);
    }
  }
  return db;
}

function eliminarAlumnoDeDB(db, alumnoId) {
  const alumno = getAlumnoPorId(db, alumnoId);
  if (!alumno) return db;
  if (alumno.grupoId) {
    const grupo = getGrupoPorId(db, alumno.grupoId);
    if (grupo) grupo.alumnos = grupo.alumnos.filter(id => id !== alumnoId);
  }
  db.alumnos = db.alumnos.filter(a => a.id !== alumnoId);
  return db;
}

function eliminarGrupoDB(db, grupoId, accion = 'sin-grupo', destinoGrupoId = null) {
  const grupo = getGrupoPorId(db, grupoId);
  if (!grupo) return db;
  grupo.alumnos.forEach(alumnoId => {
    const alumno = getAlumnoPorId(db, alumnoId);
    if (!alumno) return;
    if (accion === 'mover' && destinoGrupoId) {
      asignarAlumnoAGrupo(db, alumnoId, destinoGrupoId);
    } else {
      alumno.grupoId = null;
    }
  });
  db.grupos = db.grupos.filter(g => g.id !== grupoId);
  return db;
}

function exportarDatos() {
  const db   = loadDB();
  const json = JSON.stringify(db, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `chema-padel-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importarDatos(jsonStr) {
  try {
    const data = JSON.parse(jsonStr);
    if (!data.alumnos || !data.grupos) throw new Error('Formato inválido');
    saveDB({ ...defaultDB, ...data });
    return true;
  } catch (e) {
    console.error('[store] Error al importar:', e);
    return false;
  }
}

function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const AVATAR_COLORES = [
  '#2ecc71','#3498db','#9b59b6','#e67e22',
  '#e74c3c','#1abc9c','#f39c12','#2980b9'
];

function avatarIniciales(nombre) {
  const partes = nombre.trim().split(' ');
  const iniciales = partes.length >= 2
    ? (partes[0][0] + partes[partes.length - 1][0]).toUpperCase()
    : nombre.slice(0, 2).toUpperCase();
  const color = AVATAR_COLORES[nombre.charCodeAt(0) % AVATAR_COLORES.length];
  return { iniciales, color };
}

// ── MODAL DE CONFIRMACIÓN GENÉRICO ──────────────────────────
// Uso: confirmar('¿Eliminar a Juan?', 'Esta acción no se puede deshacer.', () => { ... });

let _confirmCallback = null;

function confirmar(titulo, subtitulo, callback) {
  _confirmCallback = callback;
  let overlay = document.getElementById('confirmOverlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'confirmOverlay';
    overlay.style.cssText = [
      'position:fixed;inset:0;z-index:9999;',
      'background:rgba(26,35,50,0.55);',
      'display:flex;align-items:center;justify-content:center;',
      'padding:20px;backdrop-filter:blur(2px);'
    ].join('');
    overlay.innerHTML = `
      <div style="background:#fff;border-radius:20px;padding:24px 20px 20px;
        width:100%;max-width:340px;
        box-shadow:0 8px 32px rgba(26,35,50,0.25);
        animation:fadeUp 0.18s ease both;">
        <div style="font-size:2rem;text-align:center;margin-bottom:10px;">🗑️</div>
        <div id="confirmTitulo" style="font-family:'Plus Jakarta Sans',sans-serif;
          font-size:1rem;font-weight:800;color:#1a2332;
          text-align:center;margin-bottom:6px;"></div>
        <div id="confirmSub" style="font-size:0.82rem;color:#7a90a8;
          text-align:center;margin-bottom:20px;line-height:1.5;"></div>
        <div style="display:flex;gap:10px;">
          <button onclick="cerrarConfirm()" style="flex:1;padding:11px;
            border:2px solid #e8f0f7;border-radius:12px;background:#f0f5fb;
            font-family:inherit;font-size:0.88rem;font-weight:700;
            color:#3d4f63;cursor:pointer;">Cancelar</button>
          <button onclick="aceptarConfirm()" style="flex:1;padding:11px;
            border:none;border-radius:12px;background:#e05c5c;
            font-family:inherit;font-size:0.88rem;font-weight:700;
            color:#fff;cursor:pointer;">Eliminar</button>
        </div>
      </div>`;
    overlay.addEventListener('click', e => {
      if (e.target === overlay) cerrarConfirm();
    });
    document.body.appendChild(overlay);
  }
  document.getElementById('confirmTitulo').textContent = titulo;
  document.getElementById('confirmSub').textContent    = subtitulo || 'Esta acción no se puede deshacer.';
  overlay.style.display = 'flex';
}

function cerrarConfirm() {
  const overlay = document.getElementById('confirmOverlay');
  if (overlay) overlay.style.display = 'none';
  _confirmCallback = null;
}

function aceptarConfirm() {
  cerrarConfirm();
  if (typeof _confirmCallback === 'function') _confirmCallback();
}
