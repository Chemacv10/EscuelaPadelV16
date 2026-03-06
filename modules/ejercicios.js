/**
 * ============================================================
 * MÓDULO EJERCICIOS – Chema Pádel v1.3
 * - Base completa: 102 ejercicios + 6 propios con animación
 * - Filtros en grid (sin scroll horizontal)
 * - Búsqueda AND (varias palabras)
 * - Función "No usar" (oculta pero conserva)
 * - Borrar con modal de confirmación
 * - Campo animUrl + botón animación
 * ============================================================ */

let editandoId  = null;
let filtroCat   = '';
let filtroNivel = '';

const DEFAULT_CATEGORIAS = ['Calentamiento', 'Carritos', 'Situaciones', 'Partiditos'];
const DEFAULT_TIPOS      = ['Ataque', 'Defensa', 'Volea', 'Saque', 'Resto', 'Remate', 'Globo', 'Táctica', 'Físico', 'Técnica básica'];
const DEFAULT_MATERIALES = ['Pelotas', 'Conos', 'Aros', 'Picas', 'Canasta', 'Red', 'Escalera coordinación'];

const CAT_ESTILOS = {
  'Calentamiento': { icon: '🏃', clase: 'cat-calentamiento' },
  'Carritos':      { icon: '🎯', clase: 'cat-carritos'      },
  'Situaciones':   { icon: '⚡', clase: 'cat-situaciones'   },
  'Partiditos':    { icon: '🏆', clase: 'cat-partiditos'    },
};

// ══════════════════════════════════════════════════════════════
// BASE DE EJERCICIOS INICIAL (108 ejercicios)
// ══════════════════════════════════════════════════════════════
const EJERCICIOS_INICIALES = [

  // ── CALENTAMIENTO (26) ────────────────────────────────────
  { nombre: 'Movilidad articular general', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '5 min', jugadores: '6', material: [], desc: 'Rotaciones de muñecas, codos, hombros, caderas, rodillas y tobillos. Movimientos lentos y controlados. 10 repeticiones por articulación.' },
  { nombre: 'Trote suave por la pista', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '5 min', jugadores: '6', material: [], desc: 'Trote suave alrededor de la pista durante 3-4 minutos. Aumentar progresivamente el ritmo. Ideal para subir pulsaciones al inicio.' },
  { nombre: 'Carrera lateral con cambio de dirección', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '5 min', jugadores: '6', material: ['Conos'], desc: 'Carrera lateral entre conos separados 4-5 metros. Cambiar de dirección al llegar a cada cono sin cruzar pies. 3 series.' },
  { nombre: 'Skipping y saltos de activación', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '5 min', jugadores: '6', material: [], desc: 'Skipping en el sitio con rodillas altas, saltos verticales y saltos laterales pequeños. Activación del tren inferior. 3 series de 20 segundos.' },
  { nombre: 'Sombras sin pelota', categoria: 'Calentamiento', tipo: 'Técnica básica', nivel: 'Ninguno', duracion: '5 min', jugadores: '6', material: ['Palas'], desc: 'Alumnos realizan sombras de derecha, revés y volea sin pelota. El monitor marca el golpe y ellos imitan. Activar el gesto técnico antes de golpear.' },
  { nombre: 'Peloteo suave desde la red', categoria: 'Calentamiento', tipo: 'Técnica básica', nivel: 'Ninguno', duracion: '10 min', jugadores: '4', material: ['Pelotas'], desc: 'Parejas enfrentadas en la red pelotean suavemente. Sin fuerza, solo contacto y control. Calentar el golpeo y el ojo antes de ejercicios más exigentes.' },
  { nombre: 'Globos lentos al fondo', categoria: 'Calentamiento', tipo: 'Globo', nivel: 'Principiante', duracion: '10 min', jugadores: '4', material: ['Pelotas'], desc: 'Un jugador en fondo lanza globos suaves al compañero del otro fondo. Ritmo tranquilo. Activar hombros, calentar el gesto del globo.' },
  { nombre: 'Volea-volea en la red', categoria: 'Calentamiento', tipo: 'Volea', nivel: 'Ninguno', duracion: '8 min', jugadores: '4', material: ['Pelotas'], desc: 'Parejas a 1 metro de la red se volea la pelota suavemente. Ritmo lento, contacto corto. Calentar muñeca y antebrazo.' },
  { nombre: 'Carrera con pique y recuperación', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '5 min', jugadores: '6', material: ['Conos'], desc: 'Desde el fondo, sprint hasta la red y vuelta caminando. Progresión: primero al 50%, luego al 70%. 5 repeticiones.' },
  { nombre: 'Peloteo de fondo cruzado', categoria: 'Calentamiento', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '10 min', jugadores: '4', material: ['Pelotas'], desc: 'Peloteo cruzado desde el fondo entre dos jugadores. Sin restricciones tácticas, solo calentar el golpe de fondo con dirección cruzada.' },
  { nombre: 'Peloteo de fondo paralelo', categoria: 'Calentamiento', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '10 min', jugadores: '4', material: ['Pelotas'], desc: 'Peloteo paralelo desde el fondo. Alternar con el peloteo cruzado. Trabajar las dos direcciones básicas del juego de fondo antes de la clase.' },
  { nombre: 'Estiramientos dinámicos', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '5 min', jugadores: '6', material: [], desc: 'Estocadas frontales y laterales, rotación de tronco con pala, balanceo de piernas adelante-atrás. Movilidad dinámica para preparar el cuerpo al juego.' },
  { nombre: 'Coordinación: pasos laterales sobre líneas', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '5 min', jugadores: '6', material: [], desc: 'Usar las líneas de la pista para hacer pasos laterales rápidos. Primero lento, luego rápido. Trabajar el juego de pies específico del pádel.' },
  { nombre: 'Mini partido de volea a volea', categoria: 'Calentamiento', tipo: 'Volea', nivel: 'Ninguno', duracion: '8 min', jugadores: '4', material: ['Pelotas'], desc: 'Parejas en la red juegan un mini partido solo de voleas. La pelota no puede botar. Ritmo suave. Activar reflejos y concentración para la clase.' },
  { nombre: 'El semáforo de calentamiento', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '8 min', jugadores: '6', material: [], desc: 'Monitor dice colores: VERDE=trote, ÁMBAR=pasos laterales, ROJO=parado en posición de espera. Activación física y mental, reacción a estímulos visuales.' },
  { nombre: 'Raqueteo con globo de playa', categoria: 'Calentamiento', tipo: 'Técnica básica', nivel: 'Ninguno', duracion: '5 min', jugadores: '6', material: ['Globo'], desc: 'Cada alumno golpea un globo de fiesta con la pala intentando que no caiga al suelo. Trabaja la coordinación ojo-pala de forma lúdica.' },
  { nombre: 'Circuito de agilidad con conos', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '8 min', jugadores: '6', material: ['Conos'], desc: 'Circuito con conos en zigzag, sprint, pasos laterales y salto. Rotación de todos los alumnos. Activación completa antes del trabajo técnico.' },
  { nombre: 'Peloteo globo-volea', categoria: 'Calentamiento', tipo: 'Globo', nivel: 'Principiante', duracion: '10 min', jugadores: '4', material: ['Pelotas'], desc: 'Un jugador en fondo hace globos, el de la red los volea de vuelta. Ritmo tranquilo. Calentar la transición defensiva-ofensiva del pádel real.' },
  { nombre: 'Piques con cambio de dirección al aviso', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '6 min', jugadores: '6', material: [], desc: 'Alumnos corren en línea. Al grito del monitor cambian de dirección bruscamente. Trabaja tiempo de reacción y desplazamiento explosivo específico.' },
  { nombre: 'Derecha y revés alternos con bote lento', categoria: 'Calentamiento', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '10 min', jugadores: '4', material: ['Pelotas'], desc: 'Peloteo lento alternando derecha y revés. Cada jugador deja botar bien la pelota antes de golpear. Sin presión, foco en la empuñadura correcta.' },
  { nombre: 'Saques suaves a la "T"', categoria: 'Calentamiento', tipo: 'Saque', nivel: 'Principiante', duracion: '8 min', jugadores: '4', material: ['Pelotas'], desc: 'Practicar el saque suave desde la posición correcta. Objetivo: que la pelota bote en la "T" del cuadro de servicio. Sin potencia, solo colocación.' },
  { nombre: 'Circuito de multisaltos', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '5 min', jugadores: '6', material: [], desc: 'Saltos pies juntos, a pata coja izquierda y derecha, saltos laterales. Series cortas de 10 repeticiones. Activación neuromuscular del tren inferior.' },
  { nombre: 'Peloteo libre', categoria: 'Calentamiento', tipo: 'Técnica básica', nivel: 'Ninguno', duracion: '10 min', jugadores: '4', material: ['Pelotas'], desc: 'Tiempo libre de peloteo sin instrucciones. Los alumnos calientan como prefieren. El monitor observa errores técnicos para corregir en la parte principal.' },
  { nombre: 'Pared de fondo: bote y golpeo suave', categoria: 'Calentamiento', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '8 min', jugadores: '3', material: ['Pelotas'], desc: 'Alumno lanza bola a la pared de fondo y la golpea tras el rebote muy suave. Foco en el ritmo "pared-jugador-pelota". Calentar el golpe de pared.' },
  { nombre: 'Juego de los colores', categoria: 'Calentamiento', tipo: 'Físico', nivel: 'Ninguno', duracion: '6 min', jugadores: '6', material: ['Conos de colores'], desc: 'Conos de distintos colores distribuidos en la pista. Monitor dice un color y los alumnos corren a tocarlo. Trabaja reacción, orientación y velocidad.' },
  { nombre: 'Sombras con desplazamiento completo', categoria: 'Calentamiento', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '8 min', jugadores: '6', material: ['Palas'], desc: 'Monitor va indicando golpes (D, R, volea D, volea R). Alumnos se desplazan y realizan la sombra del golpe con movimiento completo.' },

  // ── CARRITOS (31) ─────────────────────────────────────────
  { nombre: 'Carrito de derecha al centro', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor en red lanza bolas al lado de derecha. Alumno golpea derecha dirigida al centro. 1 bola por turno. Serie de 20 bolas. Foco: giro de cadera y acompañamiento.' },
  { nombre: 'Carrito de derecha paralela', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza desde la red. Alumno golpea derecha en dirección paralela. 1 bola. Trabajar la dirección consciente con el cuerpo de lado a la red.' },
  { nombre: 'Carrito de revés al centro', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza bolas al lado de revés. Alumno golpea revés al centro. 1 bola. Foco: empuñadura Este de revés, giro de hombros y pala atrás.' },
  { nombre: 'Carrito de revés cruzado', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Bolas al lado de revés. Golpeo cruzado con control. 1 bola. Trabajar el giro de cadera completo y la dirección cruzada del revés.' },
  { nombre: 'Carrito de volea de derecha', categoria: 'Carritos', tipo: 'Volea', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor desde el fondo lanza bolas a la red. Alumno en posición de volea golpea de derecha. 1 bola. Ritmo "1-2". Foco: cabeza de pala arriba, gesto corto.' },
  { nombre: 'Carrito de volea de revés', categoria: 'Carritos', tipo: 'Volea', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor desde el fondo lanza al lado de revés. Alumno en red volea de revés. 1 bola. Foco: codo adelante, gesto de karate, pala más alta que la mano.' },
  { nombre: 'Carrito de volea alta-baja alternos', categoria: 'Carritos', tipo: 'Volea', nivel: 'Intermedio', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor alterna bola alta y bola baja. Alumno adapta la flexión de rodillas a cada altura. 2 bolas por turno. Trabajar la lectura de la trayectoria.' },
  { nombre: 'Carrito de bandeja', categoria: 'Carritos', tipo: 'Remate', nivel: 'Intermedio', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza globos a media altura desde el fondo. Alumno ejecuta bandeja desde la red. 1 bola. Foco: pala como bandeja, impacto delante y a la derecha.' },
  { nombre: 'Carrito de remate', categoria: 'Carritos', tipo: 'Remate', nivel: 'Intermedio', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza globos altos desde el fondo. Alumno ejecuta remate. 1 bola. Foco: "3 en 1" (paso atrás, mano señala, codo a hombro), impacto en el punto más alto.' },
  { nombre: 'Carrito de remate x4', categoria: 'Carritos', tipo: 'Remate', nivel: 'Avanzado', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza globos. Alumno remata intentando que la bola salga por los cristales de fondo (x4). 1 bola. Trabajar el ángulo del golpe y la potencia controlada.' },
  { nombre: 'Carrito de globo de derecha', categoria: 'Carritos', tipo: 'Globo', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor en red lanza bolas de derecha. Alumno responde con globo alto y profundo. 1 bola. Foco: pala de abajo a arriba, acompañamiento largo.' },
  { nombre: 'Carrito de globo de revés', categoria: 'Carritos', tipo: 'Globo', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor en red lanza bolas de revés. Alumno responde con globo de revés. 1 bola. Foco: "baja, sube", acompañamiento hacia arriba, bola alta y profunda.' },
  { nombre: 'Carrito de pared de fondo derecha', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza desde la red para que la bola bote y dé en la pared de fondo. Alumno golpea tras el rebote. 1 bola. Foco: "pared-jugador-pelota", pasos de ajuste.' },
  { nombre: 'Carrito de pared de fondo revés', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza desde la red. Bola bota y rebota en pared de fondo de revés. Alumno golpea. 1 bola. Foco: colocarse de lado, dejar la bola delante del cuerpo.' },
  { nombre: 'Carrito de pared lateral derecha', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Intermedio', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza cruzado desde la red. Bola rebota en pared lateral de derecha. Alumno golpea. 1 bola. Foco: "bota, toca, pego", armado corto, golpear delante del cuerpo.' },
  { nombre: 'Carrito de pared lateral revés', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Intermedio', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza cruzado desde la red. Bola rebota en pared lateral de revés. Alumno golpea. 1 bola. Foco: lectura de la trayectoria, "bota, toca, pego".' },
  { nombre: 'Carrito D+R alternos en fondo', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Intermedio', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor alterna bolas de derecha y revés. 2 bolas por turno. Alumno se desplaza y recupera posición central tras cada golpe.' },
  { nombre: 'Carrito de volea D+R alternos', categoria: 'Carritos', tipo: 'Volea', nivel: 'Intermedio', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor alterna voleas de derecha y revés desde el fondo. 2 bolas. Alumno en red alterna sin moverse demasiado. Foco: paso lateral, ritmo "1-2".' },
  { nombre: 'Carrito de volea + globo', categoria: 'Carritos', tipo: 'Volea', nivel: 'Intermedio', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza primero una volea, luego un globo. 2 bolas. Alumno volea la primera y retrocede para recoger el globo. Trabaja la transición red-fondo.' },
  { nombre: 'Carrito de bandeja + respuesta', categoria: 'Carritos', tipo: 'Remate', nivel: 'Intermedio', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza globo. Alumno hace bandeja. Monitor lanza segundo globo. Alumno responde con globo. 2 bolas. Trabaja la continuidad de juego en la red.' },
  { nombre: 'Carrito de 3 bolas: D-R-D', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Intermedio', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza 3 bolas: derecha-revés-derecha. Alumno se desplaza golpeando cada una y recupera posición. Trabaja desplazamiento, ritmo y recuperación.' },
  { nombre: 'Carrito de 3 bolas: volea-volea-remate', categoria: 'Carritos', tipo: 'Ataque', nivel: 'Avanzado', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza volea D, volea R, globo para remate. 3 bolas. Alumno sigue la secuencia de juego de red hasta el punto. Trabajar el esquema ofensivo.' },
  { nombre: 'Carrito de bajada de pared de fondo', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Avanzado', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza bola larga. Alumno deja botar en el fondo y golpea la bajada de pared antes de que vuelva a botar. 1 bola. Foco: no atrasarse.' },
  { nombre: 'Carrito de contrapared', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Avanzado', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza bola que rebota en pared lateral y vuelve. Alumno golpea la contrapared. 1 bola. Foco: leer bien la trayectoria del segundo rebote.' },
  { nombre: 'Carrito de saque', categoria: 'Carritos', tipo: 'Saque', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas'], desc: 'Alumno practica el saque desde la posición correcta. Monitor observa y corrige empuñadura, lanzamiento y punto de impacto. Series de 10 saques.' },
  { nombre: 'Carrito de resto', categoria: 'Carritos', tipo: 'Resto', nivel: 'Principiante', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza bola simulando un saque. Alumno practica el resto. 1 bola. Foco: posición de espera, reacción y golpeo controlado al centro o cruzado.' },
  { nombre: 'Carrito de dejada de volea', categoria: 'Carritos', tipo: 'Volea', nivel: 'Avanzado', duracion: '15 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza bola alta a la red. Alumno ejecuta dejada (volea amortiguada). 1 bola. Foco: abrir la cara de la pala, acompañamiento suave.' },
  { nombre: 'Carrito de globo + subida a red', categoria: 'Carritos', tipo: 'Globo', nivel: 'Intermedio', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor en red lanza bola al fondo. Alumno hace globo y sube a red. Monitor lanza segunda bola para volea. 2 bolas. Trabaja la transición globo-subida-volea.' },
  { nombre: 'Carrito de doble pared que abre', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Avanzado', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta'], desc: 'Monitor lanza bola que pega en pared de fondo y pared lateral abriéndose. Alumno golpea antes de que llegue a la malla. 1 bola. Alta dificultad.' },
  { nombre: 'Carrito físico: volea con desplazamiento', categoria: 'Carritos', tipo: 'Físico', nivel: 'Intermedio', duracion: '20 min', jugadores: '1', material: ['Pelotas', 'Canasta', 'Conos'], desc: 'Alumno parte del cono central. Monitor lanza bola a la derecha o izquierda. Alumno se desplaza, volea y vuelve al centro. 3 bolas seguidas a ritmo rápido.' },
  { nombre: 'Carrito en rueda', categoria: 'Carritos', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '20 min', jugadores: '6', material: ['Pelotas', 'Canasta'], desc: 'Alumnos en fila. Monitor lanza una bola a cada uno en sucesión. El alumno golpea y pasa al final de la fila. 1 bola por alumno. Para grupos grandes.' },

  // ── SITUACIONES (30) ──────────────────────────────────────
  { nombre: 'Ataque red vs defensa fondo', categoria: 'Situaciones', tipo: 'Ataque', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Pareja fija en red ataca. Pareja en fondo defiende. Monitor pone la bola desde el lado de la red. Punto a punto. Rotar roles cada 5 puntos.' },
  { nombre: 'Globo o passing shot', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Avanzado', duracion: '20 min', jugadores: '4', material: ['Pelotas'], desc: 'Monitor pone bola al fondo. Pareja en red sube. Jugadores de fondo deciden: globo o passing. Trabaja la toma de decisión en situación real de juego.' },
  { nombre: 'Solo se puede jugar cruzado', categoria: 'Situaciones', tipo: 'Ataque', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Punto normal pero solo se puntúa si la bola va cruzada. El paralelo es error. Monitor pone en juego. Foco: dirección consciente y apertura del ángulo.' },
  { nombre: 'Solo paralelo', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Igual que el anterior pero solo se permite jugar paralelo. Trabaja el cambio de dirección y el uso del paralelo como variante táctica.' },
  { nombre: 'Saque y sube a red', categoria: 'Situaciones', tipo: 'Saque', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'El sacador debe subir a red tras el saque obligatoriamente. Practicar la transición saque-red como sistema de juego.' },
  { nombre: 'Red obligatoria', categoria: 'Situaciones', tipo: 'Volea', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Ambas parejas deben estar en la red siempre. Si retroceden pierden el punto. Monitor pone en juego. Trabaja el juego de red agresivo.' },
  { nombre: 'Punto corto: solo fondo', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Principiante', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Juego solo desde la línea de saque hacia el fondo. Se anula la zona de red. Ideal para principiantes. Foco: control y profundidad.' },
  { nombre: 'El muro: 2 vs 1', categoria: 'Situaciones', tipo: 'Defensa', nivel: 'Avanzado', duracion: '20 min', jugadores: '3', material: ['Pelotas'], desc: 'Dos atacan desde la red contra un defensor en fondo que ocupa todo el ancho. Monitor pone bola al de fondo. Rotar cada 3 puntos.' },
  { nombre: 'Punto con globo obligatorio', categoria: 'Situaciones', tipo: 'Globo', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Para ganar el punto es obligatorio haber hecho al menos un globo en ese punto. Si no se ha hecho globo, el punto no cuenta.' },
  { nombre: 'Liftado fondo vs volea red', categoria: 'Situaciones', tipo: 'Defensa', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Jugadores de fondo intentan pasar la red con liftados y bolas a los pies. Red debe manejar las bolas rápidas. Rotar cada 5 puntos.' },
  { nombre: 'El punto de la muerte', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Avanzado', duracion: '20 min', jugadores: '4', material: ['Pelotas'], desc: 'Si pierdes el punto, cambias de lado y el ganador se queda. Monitor pone en juego. Alta competitividad. Trabaja presión mental.' },
  { nombre: 'Diagonal cruzada libre', categoria: 'Situaciones', tipo: 'Ataque', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Cada pareja juega solo en su diagonal (media pista). Monitor pone en juego. Dos parejas juegan simultáneamente. Bueno para grupos de 4-6.' },
  { nombre: '3 vs 1 en fondo', categoria: 'Situaciones', tipo: 'Defensa', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Tres alumnos en red atacan contra uno en fondo. Monitor pone bola al de fondo. Rotar cada 3 puntos.' },
  { nombre: 'Juego con paredes: solo fondo', categoria: 'Situaciones', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Juego normal desde el fondo pero se permiten y trabajan los rebotes de pared. Monitor pone en juego. Foco: dejar botar en pared cuando sea necesario.' },
  { nombre: 'Resto y sube', categoria: 'Situaciones', tipo: 'Resto', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'El restador debe subir a red después del resto. El sacador saca y queda en fondo. Practicar la transición resto-red como sistema táctico.' },
  { nombre: 'Punto desde la T', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Principiante', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Monitor pone la bola desde la T de la red hacia el fondo. Punto normal a partir de ahí. Permite trabajar la situación de fondo-fondo sin el factor saque.' },
  { nombre: 'Duelo de voleas cortas', categoria: 'Situaciones', tipo: 'Volea', nivel: 'Avanzado', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Ambas parejas en red. Monitor pone bola. Solo se permite volear, sin remates. Trabaja el duelo de voleas cortas y dejadas. Alta precisión.' },
  { nombre: 'Peloteo de fondo sin subir', categoria: 'Situaciones', tipo: 'Técnica básica', nivel: 'Principiante', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Ningún jugador puede pasar la línea de saque. Punto solo de fondo. Monitor pone en juego. Trabaja control, dirección y profundidad.' },
  { nombre: 'Zona prohibida: el pasillo', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas', 'Conos'], desc: 'Se señala con conos el pasillo central. Las bolas que pasen por el centro no puntúan. Obliga a jugar a los lados.' },
  { nombre: 'Solo bandeja (no remate)', categoria: 'Situaciones', tipo: 'Ataque', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Cuando la bola suba al globo, el jugador de red solo puede hacer bandeja. El remate está prohibido. Trabaja la bandeja en situación real.' },
  { nombre: 'Punto libre 3 alumnos', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Principiante', duracion: '15 min', jugadores: '3', material: ['Pelotas'], desc: 'Dos alumnos contra uno. El uno tiene todo el campo. Monitor pone en juego. Rotar cada 3 puntos. Versatilidad para grupos impares.' },
  { nombre: 'Primer bote en zona de saque', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'La bola debe botar obligatoriamente en la zona de saque del rival. Si bota antes, es punto del contrario. Monitor pone en juego.' },
  { nombre: 'Solo paredes (no directo)', categoria: 'Situaciones', tipo: 'Técnica básica', nivel: 'Avanzado', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'La bola debe tocar siempre una pared antes de llegar al rival. Si va directa sin pared, es error. Alta dificultad táctica.' },
  { nombre: 'Punto largo hasta 21', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Ninguno', duracion: '25 min', jugadores: '4', material: ['Pelotas'], desc: 'Partido a 21 puntos con saque de monitor. Sin set formal, solo puntos acumulados. Permite más juego continuado.' },
  { nombre: 'Restricción de movimiento por zonas', categoria: 'Situaciones', tipo: 'Físico', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas', 'Conos'], desc: 'Cada jugador tiene una zona delimitada con conos. No puede salir de ella. Trabaja anticipación, colocación y toma de decisión rápida.' },
  { nombre: 'El comodín', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Principiante', duracion: '15 min', jugadores: '5', material: ['Pelotas'], desc: 'Cuatro jugadores juegan. El quinto es comodín y ayuda al equipo receptor en cada punto. Rotar. Para grupos de 5.' },
  { nombre: 'Remate solo al fondo', categoria: 'Situaciones', tipo: 'Remate', nivel: 'Principiante', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Cuando hay posibilidad de remate, se debe remachar al fondo sin buscar paredes. Trabaja el remate seguro. Monitor pone en juego con globos.' },
  { nombre: 'Subida a red en parejas', categoria: 'Situaciones', tipo: 'Ataque', nivel: 'Intermedio', duracion: '20 min', jugadores: '4', material: ['Pelotas'], desc: 'Ambas parejas comienzan en el fondo. La primera pareja que sube a la red tiene la ventaja ofensiva. Trabaja el timing de la subida.' },
  { nombre: 'Defensa de paredes punto largo', categoria: 'Situaciones', tipo: 'Defensa', nivel: 'Intermedio', duracion: '20 min', jugadores: '4', material: ['Pelotas'], desc: 'Una pareja ataca continuamente. La otra solo defiende usando paredes y globos. Máximo 10 golpes por punto. Trabaja la resistencia defensiva.' },

  // ── PARTIDITOS (15) ───────────────────────────────────────
  { nombre: 'Partido a 16 puntos', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Ninguno', duracion: '20 min', jugadores: '4', material: ['Pelotas'], desc: 'Partido normal hasta 16 puntos directos. Sin sets, solo puntos. Rápido y competitivo. Permite jugar varios partidos en poco tiempo.' },
  { nombre: 'Partido con regla del globo', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Intermedio', duracion: '20 min', jugadores: '4', material: ['Pelotas'], desc: 'Partido normal pero cada pareja debe hacer mínimo 1 globo por punto ganado. Obliga a integrar el globo en el juego.' },
  { nombre: 'Partido americano exprés', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Ninguno', duracion: '30 min', jugadores: '4', material: ['Pelotas'], desc: 'Americano rápido entre los 4 alumnos. Parejas rotan, puntuación individual. Jugar a 8 puntos por partido.' },
  { nombre: 'Partido con comodín', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Principiante', duracion: '20 min', jugadores: '3', material: ['Pelotas'], desc: 'Tres jugadores: uno solo contra pareja. El solo ocupa todo el campo. Si el solo gana el punto anota doble. Rotar.' },
  { nombre: 'Tie-break directo', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Ninguno', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Jugar directamente tie-breaks a 7 puntos. Máxima presión desde el primer punto. Ideal para trabajar mentalidad competitiva.' },
  { nombre: 'Partido con desventaja', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Ninguno', duracion: '20 min', jugadores: '4', material: ['Pelotas'], desc: 'La pareja de mejor nivel empieza perdiendo 0-8. Equilibrar fuerzas y trabajar la remontada.' },
  { nombre: 'Partido por puntos dobles', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Ninguno', duracion: '20 min', jugadores: '4', material: ['Pelotas'], desc: 'Los puntos ganados con remate o dejada valen doble. Incentiva el juego ofensivo y la búsqueda del golpe ganador. A 16 puntos.' },
  { nombre: 'Partido con saque libre', categoria: 'Partiditos', tipo: 'Saque', nivel: 'Ninguno', duracion: '20 min', jugadores: '4', material: ['Pelotas'], desc: 'Partido normal pero el sacador puede sacar desde donde quiera de la zona de saque. Trabajar variantes del saque.' },
  { nombre: 'Partido de solo voleas y remates', categoria: 'Partiditos', tipo: 'Volea', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Todos los jugadores en la red. Monitor pone la bola en juego. Solo se puede volear o rematar. No se puede ir al fondo.' },
  { nombre: 'Partido a una vida', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Ninguno', duracion: '20 min', jugadores: '6', material: ['Pelotas'], desc: 'Dos parejas juegan. La tercera espera. Si la pareja pierde un punto, sale. Entra la pareja que esperaba. El ganador siempre se queda.' },
  { nombre: 'Partido con límite de golpes', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Avanzado', duracion: '20 min', jugadores: '4', material: ['Pelotas'], desc: 'Cada jugador puede dar como máximo 2 golpes seguidos antes de que golpee su compañero. Obliga a mover la pelota en pareja.' },
  { nombre: 'Partido de campo reducido', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Principiante', duracion: '15 min', jugadores: '4', material: ['Pelotas', 'Conos'], desc: 'Partido normal pero solo en media pista (de la línea de saque a la red). Ideal para principiantes con poca experiencia de juego.' },
  { nombre: 'Partido 3x3', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Principiante', duracion: '20 min', jugadores: '6', material: ['Pelotas'], desc: 'Tres contra tres usando toda la pista. Formato inusual que obliga a la comunicación y cobertura. Monitor pone todas las bolas en juego.' },
  { nombre: 'Partido de globos', categoria: 'Partiditos', tipo: 'Globo', nivel: 'Intermedio', duracion: '15 min', jugadores: '4', material: ['Pelotas'], desc: 'Solo se gana el punto si se hace con un globo que no sea devuelto. Los demás puntos no cuentan. Obliga a buscar el globo como golpe principal.' },
  { nombre: 'Partido libre con saque de monitor', categoria: 'Partiditos', tipo: 'Táctica', nivel: 'Ninguno', duracion: '25 min', jugadores: '4', material: ['Pelotas'], desc: 'Partido normal a 21 puntos, pero el monitor pone todas las bolas en juego. Elimina el factor saque. Más tiempo de juego efectivo por punto.' },

  // ── EJERCICIOS PROPIOS (6) — con animación ────────────────
  { nombre: '3 Fallos', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Ninguno', duracion: '10-15 min', jugadores: '6', material: [], animUrl: '../animations/animacion_3fallos.html', desc: 'Ejercicio autogestionado. Dos Reyes defienden cada uno su rectángulo de saque. El resto son Aspirantes y esperan a cada lado del cesto. Los aspirantes ponen la bola en juego desde detrás de la línea de saque y el punto se juega dentro de los rectángulos. Si el Rey falla, acumula un fallo. Al tercer fallo, el aspirante que provocó el último punto se convierte en el nuevo Rey. El ex-Rey pasa a esperar al lado opuesto del cesto. Los aspirantes rotan tras cada punto y no pueden repetir seguido contra el mismo Rey. Norma de seguridad: no se permite golpear contra la pared del fondo. El monitor apenas interviene.' },
  { nombre: 'Sube a la Red', categoria: 'Situaciones', tipo: 'Ataque', nivel: 'Ninguno', duracion: '15 min', jugadores: '4', material: [], animUrl: '../animations/animacion_sube_red-1.html', desc: 'El monitor se sitúa en el poste de la red con el cesto. Los jugadores arrancan siempre desde el fondo. El monitor pone la bola en juego con la mano al equipo que perdió el último punto. El equipo que gana el punto recibe inmediatamente una dejada del monitor — bola suave cerca de la red. Si ganan ese punto de dejada, se llevan el punto real. Si lo pierden, la dejada pasa al otro equipo. El monitor controla la dificultad con la altura y velocidad de la dejada. Se permite tocar la red durante el juego.' },
  { nombre: '21 A', categoria: 'Situaciones', tipo: 'Volea', nivel: 'Principiante', duracion: '20 min', jugadores: '6', material: [], animUrl: '../animations/animacion_21A.html', desc: 'Cada equipo forma un triángulo: un jugador en la red y dos en el fondo. El jugador de red solo puede golpear de volea (sin bote). Los de fondo solo pueden golpear tras bote, nunca de volea. Incumplir la norma supone perder el punto. El monitor lanza desde el fondo a los jugadores de fondo del equipo contrario, alternando entre los dos. La bola siempre va de un equipo al otro, nunca entre compañeros. Cada 3 puntos rotan las posiciones del triángulo. Con 6 jugadores: al llegar a 11 puntos ambos equipos cambian de lado. Se juega a 21 puntos.' },
  { nombre: '21 B', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Principiante', duracion: '20 min', jugadores: '6', material: [], animUrl: '../animations/animacion_21B.html', desc: 'Los tres jugadores de cada equipo se colocan en el fondo: uno en el centro y uno a cada lado. Norma: el jugador que acaba de golpear no puede golpear la siguiente bola. Obliga a comunicarse constantemente ("yo no puedo, ve tú"), fomenta la visión de campo y trabaja el desmarque y coordinación entre los tres. El monitor lanza desde el fondo al equipo contrario. Con 6 jugadores, al llegar a 11 puntos ambos equipos cambian de lado. Se juega a 21 puntos.' },
  { nombre: '21 C', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Principiante', duracion: '20 min', jugadores: '6', material: [], animUrl: '../animations/animacion_21C.html', desc: 'Se juega en media pista, solo dentro de los rectángulos de saque. Cada equipo establece un orden fijo: A1, A2, A3 de forma cíclica. A1 golpea y se quita, A2 golpea el siguiente, luego A3, y vuelve a empezar. Un jugador no se quita hasta que golpea una bola real. El orden no avanza hasta que hay golpe real. El monitor lanza desde el fondo. Con 6 jugadores, al llegar a 11 puntos cambian de lado. Se juega a 21 puntos.' },
  { nombre: 'El Olímpico', categoria: 'Situaciones', tipo: 'Táctica', nivel: 'Ninguno', duracion: '20 min', jugadores: '6', material: [], animUrl: '../animations/animacion_olimpico.html', desc: 'Un Rey defiende su lado y los Aspirantes intentan destronarle. El monitor se coloca en el fondo del lado de los Reyes con el cesto y pone la bola en juego. Se juega a 2 puntos, pero un golpe ganador directo en cualquier momento gana el partido. Solo cuenta ganar siendo Rey. Disponible en formato individual (3-4 jugadores, media pista) y en parejas (5-6 jugadores, pista completa). Cada formato tiene versión A (cambio tranquilo) y versión B (cambio inmediato con presión).' },
];

// ── Helpers de configuración ─────────────────────────────────
function getConfig() {
  const db = loadDB();
  if (!db.config) {
    db.config = {
      categorias: [...DEFAULT_CATEGORIAS],
      tipos:      [...DEFAULT_TIPOS],
      materiales: [...DEFAULT_MATERIALES]
    };
  }
  return db.config;
}

function saveConfig(config) {
  const db = loadDB();
  db.config = config;
  saveDB(db);
}

// ── Toast ─────────────────────────────────────────────────────
const toastEl = document.getElementById('toast');
let toastTimer;
function showToast(msg, tipo = 'toast-success') {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.className = `show ${tipo}`;
  toastTimer = setTimeout(() => { toastEl.className = ''; }, 2800);
}

// ── Precarga ejercicios iniciales ────────────────────────────
function precargarSiVacio() {
  const db = loadDB();
  if (!db.ejercicios) db.ejercicios = [];

  // Nombres ya en la DB — para no duplicar
  const yaExisten = new Set(
    db.ejercicios.map(e => e.nombre.toLowerCase().trim())
  );

  // Añadir solo los que faltan de la lista base
  const nuevos = EJERCICIOS_INICIALES
    .filter(e => !yaExisten.has(e.nombre.toLowerCase().trim()))
    .map(e => ({
      id:          generarId('ej'),
      nombre:      e.nombre,
      descripcion: e.desc,
      categoria:   e.categoria,
      tipo:        e.tipo,
      nivel:       e.nivel,
      duracion:    e.duracion,
      jugadores:   e.jugadores,
      material:    e.material || [],
      videoUrl:    e.videoUrl || '',
      animUrl:     e.animUrl  || '',
      noUsar:      false,
      ultimoUso:   null,
      creadoEn:    new Date().toISOString()
    }));

  if (nuevos.length > 0) {
    db.ejercicios = [...db.ejercicios, ...nuevos];
    showToast(`✅ ${nuevos.length} ejercicios nuevos añadidos`, 'toast-info');
  }

  if (!db.config) {
    db.config = {
      categorias: [...DEFAULT_CATEGORIAS],
      tipos:      [...DEFAULT_TIPOS],
      materiales: [...DEFAULT_MATERIALES]
    };
  }

  saveDB(db);
}

// ── Helpers de categoría ─────────────────────────────────────
function getCatIcon(cat)  { return CAT_ESTILOS[cat]?.icon  || '📌'; }
function getCatClase(cat) { return CAT_ESTILOS[cat]?.clase || 'cat-otro'; }

// ── Render filtros en GRID ────────────────────────────────────
const CAT_PNG = {
  'Calentamiento': '../icons/nav/cat_calentamiento.png',
  'Carritos':      '../icons/nav/cat_carritos.png',
  'Situaciones':   '../icons/nav/cat_situaciones.png',
  'Partiditos':    '../icons/nav/cat_partiditos.png',
};

function renderFilterCat() {
  const config = getConfig();
  const cats   = config.categorias;

  // Fila 1: Todas + primeras 2 categorías
  // Fila 2: resto
  const fila1 = [''];          // '' = Todas
  const fila2 = [];
  cats.forEach((c, i) => {
    if (i < 2) fila1.push(c); else fila2.push(c);
  });

  const makeChip = (c) => {
    const label    = c === '' ? 'Todas' : c;
    const isActive = filtroCat === c;
    const icono    = c !== '' && CAT_PNG[c]
      ? `<img class="chip-cat-img" src="${CAT_PNG[c]}" alt="${label}">`
      : `<span class="chip-ico">${c === '' ? '⭐' : getCatIcon(c)}</span>`;
    return `<button class="filter-chip-grid ${isActive ? 'active' : ''}"
      onclick="setFiltroCat(this,'${escHtml(c)}')">
      ${icono}
      <span>${label}</span>
    </button>`;
  };

  let html = `<div class="filter-grid-row">${fila1.map(makeChip).join('')}</div>`;
  if (fila2.length > 0) {
    html += `<div class="filter-grid-row filter-grid-row-2">${fila2.map(makeChip).join('')}</div>`;
  }

  document.getElementById('filterCat').innerHTML = html;
}

function setFiltroCat(el, cat) {
  filtroCat = cat;
  document.querySelectorAll('#filterCat .filter-chip-grid').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  renderLista();
}

function setFiltroNivel(el, nivel) {
  filtroNivel = nivel;
  document.querySelectorAll('#filterNivel .filter-chip-grid').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  renderLista();
}

// ── Toggle "No usar" ─────────────────────────────────────────
function toggleNoUsar(id) {
  const db = loadDB();
  const ej = db.ejercicios.find(e => e.id === id);
  if (!ej) return;
  ej.noUsar = !ej.noUsar;
  saveDB(db);
  showToast(ej.noUsar ? '🚫 Ejercicio ocultado' : '✅ Ejercicio restaurado');
  renderLista();
}

// ── Modal Ejercicio ───────────────────────────────────────────
function abrirModal(ejId = null) {
  editandoId = ejId;
  const config = getConfig();
  const db     = loadDB();

  const selCat  = document.getElementById('fCategoria');
  const selTipo = document.getElementById('fTipo');
  const selMat  = document.getElementById('fMaterial');

  selCat.innerHTML  = config.categorias.map(c => `<option value="${escHtml(c)}">${escHtml(c)}</option>`).join('');
  selTipo.innerHTML = config.tipos.map(t => `<option value="${escHtml(t)}">${escHtml(t)}</option>`).join('');
  selMat.innerHTML  = config.materiales.map(m => `<option value="${escHtml(m)}">${escHtml(m)}</option>`).join('');

  if (ejId) {
    const ej = db.ejercicios.find(e => e.id === ejId);
    if (!ej) return;
    document.getElementById('modalTitle').textContent  = 'Editar Ejercicio';
    document.getElementById('btnGuardar').textContent  = 'Guardar cambios';
    document.getElementById('fNombre').value    = ej.nombre;
    document.getElementById('fDesc').value      = ej.descripcion || '';
    selCat.value                                = ej.categoria;
    selTipo.value                               = ej.tipo;
    document.getElementById('fNivel').value     = ej.nivel;
    document.getElementById('fDuracion').value  = ej.duracion || '';
    document.getElementById('fJugadores').value = ej.jugadores || '';
    document.getElementById('fVideoUrl').value  = ej.videoUrl || '';
    document.getElementById('fAnimUrl').value   = ej.animUrl  || '';
    Array.from(selMat.options).forEach(opt => {
      opt.selected = (ej.material || []).includes(opt.value);
    });
  } else {
    document.getElementById('modalTitle').textContent = 'Nuevo Ejercicio';
    document.getElementById('btnGuardar').textContent = 'Guardar ejercicio';
    document.getElementById('fNombre').value    = '';
    document.getElementById('fDesc').value      = '';
    document.getElementById('fNivel').value     = 'Ninguno';
    document.getElementById('fDuracion').value  = '';
    document.getElementById('fJugadores').value = '';
    document.getElementById('fVideoUrl').value  = '';
    document.getElementById('fAnimUrl').value   = '';
    Array.from(selMat.options).forEach(opt => opt.selected = false);
  }

  document.getElementById('modalOverlay').classList.add('open');
  setTimeout(() => document.getElementById('fNombre').focus(), 300);
}

function cerrarModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  editandoId = null;
}

function cerrarModalOverlay(e) {
  if (e.target === document.getElementById('modalOverlay')) cerrarModal();
}

document.getElementById('fNombre').addEventListener('keydown', e => {
  if (e.key === 'Enter') guardarEjercicio();
});

// ── Guardar ejercicio ─────────────────────────────────────────
function guardarEjercicio() {
  const nombre    = document.getElementById('fNombre').value.trim();
  const desc      = document.getElementById('fDesc').value.trim();
  const categoria = document.getElementById('fCategoria').value;
  const tipo      = document.getElementById('fTipo').value;
  const nivel     = document.getElementById('fNivel').value;
  const duracion  = document.getElementById('fDuracion').value;
  const jugadores = document.getElementById('fJugadores').value;
  const selMat    = document.getElementById('fMaterial');
  const material  = Array.from(selMat.selectedOptions).map(o => o.value);
  const videoUrl  = document.getElementById('fVideoUrl').value.trim();
  const animUrl   = document.getElementById('fAnimUrl').value.trim();

  if (!nombre) {
    showToast('⚠️ El nombre es obligatorio', 'toast-error');
    document.getElementById('fNombre').focus();
    return;
  }

  const db = loadDB();
  const duplicado = db.ejercicios.some(e =>
    e.nombre.toLowerCase() === nombre.toLowerCase() && e.id !== editandoId
  );
  if (duplicado) {
    showToast('⚠️ Ya existe un ejercicio con ese nombre', 'toast-error');
    return;
  }

  if (editandoId) {
    const ej = db.ejercicios.find(e => e.id === editandoId);
    if (ej) {
      ej.nombre      = nombre;
      ej.descripcion = desc;
      ej.categoria   = categoria;
      ej.tipo        = tipo;
      ej.nivel       = nivel;
      ej.duracion    = duracion;
      ej.jugadores   = jugadores;
      ej.material    = material;
      ej.videoUrl    = videoUrl;
      ej.animUrl     = animUrl;
    }
    saveDB(db);
    showToast(`✅ "${nombre}" actualizado`);
  } else {
    db.ejercicios.push({
      id:          generarId('ej'),
      nombre, descripcion: desc, categoria, tipo, nivel,
      duracion, jugadores, material, videoUrl, animUrl,
      noUsar:    false,
      ultimoUso: null,
      creadoEn:  new Date().toISOString()
    });
    saveDB(db);
    showToast(`✅ "${nombre}" añadido`);
  }

  cerrarModal();
  renderLista();
}

// ── Eliminar ejercicio (con modal de confirmación) ────────────
function eliminarEjercicio(id) {
  const db = loadDB();
  const ej = db.ejercicios.find(e => e.id === id);
  if (!ej) return;
  confirmar(
    `¿Eliminar "${ej.nombre}"?`,
    'Esta acción no se puede deshacer.',
    () => {
      const db2 = loadDB();
      db2.ejercicios = db2.ejercicios.filter(e => e.id !== id);
      saveDB(db2);
      showToast(`🗑️ "${ej.nombre}" eliminado`);
      renderLista();
    }
  );
}

// ── Expandir/colapsar ────────────────────────────────────────
function toggleCard(id) {
  const card = document.querySelector(`.ej-card[data-id="${id}"]`);
  if (!card) return;
  document.querySelectorAll('.ej-card.expanded').forEach(c => {
    if (c !== card) c.classList.remove('expanded');
  });
  card.classList.toggle('expanded');
}

// ── Importar ejercicios desde JSON ───────────────────────────
function importarEjercicios(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const data  = JSON.parse(ev.target.result);
      const lista = Array.isArray(data) ? data : data.ejercicios;
      if (!lista || !Array.isArray(lista)) throw new Error('Formato incorrecto');

      const db = loadDB();
      let añadidos = 0;
      lista.forEach(item => {
        if (!item.nombre) return;
        const existe = db.ejercicios.some(e => e.nombre.toLowerCase() === item.nombre.toLowerCase());
        if (!existe) {
          db.ejercicios.push({
            id:          generarId('ej'),
            nombre:      item.nombre,
            descripcion: item.descripcion || item.desc || '',
            categoria:   item.categoria || 'Situaciones',
            tipo:        item.tipo || 'Táctica',
            nivel:       item.nivel || 'Ninguno',
            duracion:    item.duracion || '',
            jugadores:   item.jugadores || '',
            material:    item.material || [],
            videoUrl:    item.videoUrl || '',
            animUrl:     item.animUrl  || '',
            noUsar:      false,
            ultimoUso:   null,
            creadoEn:    new Date().toISOString()
          });
          añadidos++;
        }
      });
      saveDB(db);
      showToast(`✅ ${añadidos} ejercicio${añadidos !== 1 ? 's' : ''} importado${añadidos !== 1 ? 's' : ''}`, 'toast-success');
      renderLista();
    } catch (err) {
      showToast('❌ Archivo JSON inválido', 'toast-error');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

// ── Exportar ejercicios ───────────────────────────────────────
function exportarEjercicios() {
  const db   = loadDB();
  const data = { ejercicios: db.ejercicios };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `chema-padel-ejercicios-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('📤 Ejercicios exportados', 'toast-info');
}

// ── Modal Configuración ───────────────────────────────────────
function abrirConfigModal() {
  renderConfig();
  document.getElementById('configOverlay').classList.add('open');
}

function cerrarConfigModal() {
  document.getElementById('configOverlay').classList.remove('open');
  renderFilterCat();
  renderLista();
}

function cerrarConfigOverlay(e) {
  if (e.target === document.getElementById('configOverlay')) cerrarConfigModal();
}

function renderConfig() {
  const config = getConfig();
  document.getElementById('configCats').innerHTML = config.categorias.map(c =>
    `<span class="config-chip">${getCatIcon(c)} ${escHtml(c)} <button onclick="eliminarConfigItem('categorias','${escHtml(c)}')">×</button></span>`
  ).join('');
  document.getElementById('configTipos').innerHTML = config.tipos.map(t =>
    `<span class="config-chip">${escHtml(t)} <button onclick="eliminarConfigItem('tipos','${escHtml(t)}')">×</button></span>`
  ).join('');
  document.getElementById('configMateriales').innerHTML = config.materiales.map(m =>
    `<span class="config-chip">📦 ${escHtml(m)} <button onclick="eliminarConfigItem('materiales','${escHtml(m)}')">×</button></span>`
  ).join('');
}

function añadirCategoria() {
  const input = document.getElementById('newCat');
  const val   = input.value.trim();
  if (!val) return;
  const config = getConfig();
  if (!config.categorias.includes(val)) { config.categorias.push(val); saveConfig(config); }
  input.value = '';
  renderConfig();
}

function añadirTipo() {
  const input = document.getElementById('newTipo');
  const val   = input.value.trim();
  if (!val) return;
  const config = getConfig();
  if (!config.tipos.includes(val)) { config.tipos.push(val); saveConfig(config); }
  input.value = '';
  renderConfig();
}

function añadirMaterial() {
  const input = document.getElementById('newMaterial');
  const val   = input.value.trim();
  if (!val) return;
  const config = getConfig();
  if (!config.materiales.includes(val)) { config.materiales.push(val); saveConfig(config); }
  input.value = '';
  renderConfig();
}

function eliminarConfigItem(coleccion, valor) {
  const config = getConfig();
  config[coleccion] = config[coleccion].filter(v => v !== valor);
  saveConfig(config);
  renderConfig();
}

document.getElementById('newCat').addEventListener('keydown',      e => { if (e.key === 'Enter') añadirCategoria(); });
document.getElementById('newTipo').addEventListener('keydown',     e => { if (e.key === 'Enter') añadirTipo(); });
document.getElementById('newMaterial').addEventListener('keydown', e => { if (e.key === 'Enter') añadirMaterial(); });

// ── Render lista ─────────────────────────────────────────────
function renderLista() {
  const db     = loadDB();
  const query  = document.getElementById('searchInput').value.trim().toLowerCase();
  const lista  = document.getElementById('listaEjercicios');

  let ejercicios = db.ejercicios || [];

  // Filtros de categoría y nivel
  if (filtroCat)   ejercicios = ejercicios.filter(e => e.categoria === filtroCat);
  if (filtroNivel) ejercicios = ejercicios.filter(e => e.nivel === filtroNivel);

  // Búsqueda AND: cada palabra del query debe estar presente
  if (query) {
    const palabras = query.split(/\s+/).filter(Boolean);
    ejercicios = ejercicios.filter(e => {
      const texto = `${e.nombre} ${e.descripcion || ''} ${e.tipo}`.toLowerCase();
      return palabras.every(p => texto.includes(p));
    });
  }

  // Ordenar: no-usar al final, luego por último uso, luego alfabético
  ejercicios = [...ejercicios].sort((a, b) => {
    if (a.noUsar !== b.noUsar) return a.noUsar ? 1 : -1;
    if (a.ultimoUso && b.ultimoUso) return new Date(b.ultimoUso) - new Date(a.ultimoUso);
    if (a.ultimoUso) return -1;
    if (b.ultimoUso) return 1;
    return a.nombre.localeCompare(b.nombre);
  });

  const total = (db.ejercicios || []).length;
  document.getElementById('sectionCount').textContent = `${total} ejercicio${total !== 1 ? 's' : ''}`;

  if (total === 0) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">🎾</div><p>Sin ejercicios. Pulsa ＋ para añadir.</p></div>`;
    return;
  }
  if (ejercicios.length === 0) {
    lista.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><p>No hay ejercicios que coincidan con los filtros.</p></div>`;
    return;
  }

  lista.innerHTML = ejercicios.map(ej => {
    const catClase = getCatClase(ej.categoria);
    const catPng   = CAT_PNG[ej.categoria];
    const catIcon  = catPng
      ? `<img src="${catPng}" alt="${ej.categoria}" style="width:28px;height:28px;object-fit:contain;">`
      : getCatIcon(ej.categoria);
    const noUsar   = !!ej.noUsar;

    const badgeNivel = ej.nivel && ej.nivel !== 'Ninguno'
      ? `<span class="badge badge-${ej.nivel.toLowerCase()}">${ej.nivel}</span>`
      : '';

    const ultimoUsoTexto = ej.ultimoUso
      ? `Usado: ${new Date(ej.ultimoUso).toLocaleDateString('es-ES')}`
      : 'Nunca usado';

    const materialTexto = ej.material?.length > 0 ? ej.material.join(', ') : '—';

    const btnAnim  = ej.animUrl
      ? `<a href="${escHtml(ej.animUrl)}" target="_blank" rel="noopener" class="btn btn-anim btn-sm">🏃 Animación</a>`
      : '';
    const btnVideo = ej.videoUrl
      ? `<a href="${escHtml(ej.videoUrl)}" target="_blank" rel="noopener" class="btn btn-video btn-sm">▶️ Video</a>`
      : '';
    const btnNoUsar = noUsar
      ? `<button class="btn btn-restaurar btn-sm" onclick="toggleNoUsar('${ej.id}')">✅ Volver a usar</button>`
      : `<button class="btn btn-nouse btn-sm" onclick="toggleNoUsar('${ej.id}')">🚫 No usar</button>`;

    return `
      <div class="ej-card ${noUsar ? 'no-usar' : ''}" data-id="${ej.id}">
        <div class="ej-compact" onclick="toggleCard('${ej.id}')">
          <div class="cat-icon ${catClase}">${catIcon}</div>
          <div class="card-info">
            <div class="card-name">${escHtml(ej.nombre)}</div>
            <div class="card-meta">
              <span style="font-weight:600;color:var(--gris-2)">${escHtml(ej.tipo)}</span>
              ${badgeNivel}
              ${ej.duracion ? `<span>· ${escHtml(ej.duracion)}</span>` : ''}
            </div>
          </div>
          ${noUsar ? '<span class="badge-no-usar">🚫 oculto</span>' : ''}
          <span class="chevron">▾</span>
        </div>

        <div class="ej-expanded">
          ${ej.descripcion ? `<div class="ej-desc">${escHtml(ej.descripcion)}</div>` : ''}
          <div class="ej-tags">
            <span class="tag">📂 ${escHtml(ej.categoria)}</span>
            <span class="tag">🎯 ${escHtml(ej.tipo)}</span>
            ${ej.jugadores ? `<span class="tag">👥 ${escHtml(ej.jugadores)} jugadores</span>` : ''}
            ${ej.duracion  ? `<span class="tag">⏱ ${escHtml(ej.duracion)}</span>` : ''}
            ${ej.material?.length > 0 ? `<span class="tag">📦 ${escHtml(materialTexto)}</span>` : ''}
          </div>
          <div class="uso-date">🕐 ${ultimoUsoTexto}</div>
          <div class="card-actions ej-actions">
            ${btnAnim}
            ${btnVideo}
            <button class="btn btn-secondary btn-sm" onclick="abrirModal('${ej.id}')">✏️ Editar</button>
            ${btnNoUsar}
            <button class="btn btn-danger-ghost btn-sm" onclick="eliminarEjercicio('${ej.id}')">🗑️ Borrar</button>
          </div>
        </div>
      </div>`;
  }).join('');
}

// ── Inicializar ───────────────────────────────────────────────
precargarSiVacio();
renderFilterCat();
renderLista();
