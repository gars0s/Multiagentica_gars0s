const clave = "diarioDeEstudio.sesiones";
const formulario = document.querySelector("#formulario");
const fecha = document.querySelector("#fecha");
const tema = document.querySelector("#tema");
const minutos = document.querySelector("#minutos");
const aviso = document.querySelector("#aviso");
const lista = document.querySelector("#lista");
const formatoFecha = new Intl.DateTimeFormat("es", { dateStyle: "long" });

function fechaLocal(dia) {
  const mes = String(dia.getMonth() + 1).padStart(2, "0");
  const numero = String(dia.getDate()).padStart(2, "0");
  return `${dia.getFullYear()}-${mes}-${numero}`;
}

function calcularRacha(sesiones, hoy) {
  const fechas = new Set(sesiones.map(sesion => sesion.fecha));
  const dia = new Date(hoy);
  if (!fechas.has(fechaLocal(dia))) dia.setDate(dia.getDate() - 1);

  let racha = 0;
  while (fechas.has(fechaLocal(dia))) {
    racha++;
    dia.setDate(dia.getDate() - 1);
  }
  return racha;
}

function cargarSesiones() {
  return JSON.parse(localStorage.getItem(clave) || "[]");
}

function mostrarSesiones(sesiones) {
  const racha = calcularRacha(sesiones, new Date());
  document.querySelector("#racha").textContent = `${racha} ${racha === 1 ? "día" : "días"}`;
  document.querySelector("#vacio").hidden = sesiones.length > 0;
  lista.replaceChildren();

  sesiones.sort((a, b) => b.fecha.localeCompare(a.fecha));
  for (const sesion of sesiones) {
    const fila = document.createElement("li");
    const titulo = document.createElement("strong");
    const detalle = document.createElement("span");
    titulo.textContent = sesion.tema;
    const dia = new Date(`${sesion.fecha}T12:00:00`);
    detalle.textContent = `${formatoFecha.format(dia)} · ${sesion.minutos.toLocaleString("es", { maximumSignificantDigits: 17 })} min`;
    fila.append(titulo, detalle);
    lista.append(fila);
  }
}

function actualizar() {
  const hoy = fechaLocal(new Date());
  if (!fecha.value || fecha.value === fecha.max) fecha.value = hoy;
  fecha.max = hoy;
  try {
    mostrarSesiones(cargarSesiones());
    aviso.textContent = "";
  } catch {
    aviso.textContent = "No se han podido leer las sesiones guardadas.";
  }
}

formulario.addEventListener("input", () => {
  tema.setCustomValidity(tema.value.trim() ? "" : "Escribe un tema.");
  minutos.setCustomValidity(minutos.valueAsNumber > 0 ? "" : "Introduce un número mayor que cero.");
});

formulario.addEventListener("submit", evento => {
  evento.preventDefault();
  const sesion = { fecha: fecha.value, tema: tema.value.trim(), minutos: minutos.valueAsNumber };
  try {
    const sesiones = cargarSesiones();
    sesiones.unshift(sesion);
    localStorage.setItem(clave, JSON.stringify(sesiones));
  } catch {
    aviso.textContent = "No se ha podido guardar la sesión en este navegador.";
    return;
  }
  formulario.reset();
  actualizar();
});

// Actualiza la racha también si el diario sigue abierto al cambiar de día.
function actualizarAlCambiarDeDia() {
  actualizar();
  const medianoche = new Date();
  medianoche.setHours(24, 0, 0, 0);
  setTimeout(actualizarAlCambiarDeDia, medianoche.getTime() - Date.now());
}

window.addEventListener("focus", actualizar);
window.addEventListener("storage", actualizar);
actualizarAlCambiarDeDia();
