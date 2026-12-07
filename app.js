function fechaLocal(dia) {
  const year = String(dia.getFullYear()).padStart(4, "0");
  const mes = String(dia.getMonth() + 1).padStart(2, "0");
  const numero = String(dia.getDate()).padStart(2, "0");
  return `${year}-${mes}-${numero}`;
}

function getHeatMapDates(today) {
  const day = new Date(today);
  day.setHours(12, 0, 0, 0);
  const daysSinceMonday = (day.getDay() + 6) % 7;
  day.setDate(day.getDate() - daysSinceMonday - 11 * 7);

  const weeks = [];
  for (let weekIndex = 0; weekIndex < 12; weekIndex++) {
    const week = [];
    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      week.push(fechaLocal(day));
      day.setDate(day.getDate() + 1);
    }
    weeks.push(week);
  }

  return {
    weeks,
    firstDate: weeks[0][0],
    lastDate: weeks[11][6],
    todayDate: fechaLocal(today),
  };
}

function parseHeatMapHistory(raw) {
  if (raw === null) return [];
  try {
    const sessions = JSON.parse(raw);
    return Array.isArray(sessions) ? sessions : null;
  } catch {
    return null;
  }
}

function normalizeHeatMapSession(session) {
  if (!session || typeof session.fecha !== "string") return null;
  const { fecha: date, minutos: minutes } = session;
  if (!Number.isFinite(minutes) || minutes <= 0) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;

  const [year, month, day] = date.split("-").map(Number);
  const localDay = new Date(2000, 0, 1, 12);
  localDay.setFullYear(year, month - 1, day);
  if (year === 0 || fechaLocal(localDay) !== date) return null;
  return { date, minutes };
}

function sumDecimalMinutes(minutes) {
  if (minutes.length === 0) return "0";
  const parts = minutes.map(value => {
    const [mantissa, exponent = "0"] = String(value).split("e");
    const [integer, fraction = ""] = mantissa.split(".");
    return {
      coefficient: BigInt(integer + fraction),
      scale: fraction.length - Number(exponent),
    };
  });

  // Align decimal places before adding, without binary floating-point rounding.
  const scale = parts.reduce((largest, part) => Math.max(largest, part.scale), 0);
  let total = 0n;
  for (const part of parts) {
    total += part.coefficient * 10n ** BigInt(scale - part.scale);
  }

  const digits = total.toString().padStart(scale + 1, "0");
  if (scale === 0) return digits;
  const integer = digits.slice(0, -scale);
  const fraction = digits.slice(-scale).replace(/0+$/, "");
  return fraction ? `${integer}.${fraction}` : integer;
}

const heatMapLevels = [
  { id: "none", minimum: 0, label: "Sin actividad" },
  { id: "light", minimum: 0, label: "Suave" },
  { id: "medium", minimum: 15, label: "Medio" },
  { id: "strong", minimum: 30, label: "Intenso" },
  { id: "maximum", minimum: 60, label: "Máximo" },
];

function getHeatMapLevel(total) {
  if (total === "0") return "none";
  // Each threshold is a whole number, so only the integer part is needed.
  const wholeMinutes = BigInt(total.split(".")[0]);
  return heatMapLevels.findLast(level => wholeMinutes >= BigInt(level.minimum)).id;
}

function buildHeatMap(sessions, today) {
  const { weeks, firstDate, todayDate } = getHeatMapDates(today);
  const minutesByDate = new Map();
  for (const record of sessions) {
    const session = normalizeHeatMapSession(record);
    if (!session || session.date < firstDate || session.date > todayDate) continue;

    if (!minutesByDate.has(session.date)) minutesByDate.set(session.date, []);
    minutesByDate.get(session.date).push(session.minutes);
  }

  return weeks.map(week => week.map(date => {
    if (date > todayDate) return { date, future: true };
    const total = sumDecimalMinutes(minutesByDate.get(date) || []);
    return { date, total, level: getHeatMapLevel(total) };
  }));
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

function getWeeklyTotal(sessions, today) {
  if (!Array.isArray(sessions)) return null;

  const monday = new Date(today);
  const daysSinceMonday = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - daysSinceMonday);
  const startDate = fechaLocal(monday);
  const endDate = fechaLocal(today);

  const minutes = [];
  for (const record of sessions) {
    const session = normalizeHeatMapSession(record);
    if (session && session.date >= startDate && session.date <= endDate) {
      minutes.push(session.minutes);
    }
  }
  return sumDecimalMinutes(minutes);
}

function parseWeeklyGoal(raw) {
  if (typeof raw !== "string") return null;
  const match = /^\+?(\d*)(?:[.,](\d*))?(?:e([+-]?\d+))?$/i.exec(raw.trim());
  if (!match) return null;

  const [, integer, fraction = "", exponent = "0"] = match;
  const digits = (integer + fraction).replace(/^0+/, "");
  if (!digits) return null;

  // The exponent moves the decimal point; the value itself stays as text.
  const shift = Number(exponent);
  if (!Number.isSafeInteger(shift)) return null;
  const wholeLength = digits.length - fraction.length + shift;
  const maximum = "9007199254740991";
  if (wholeLength < 1 || wholeLength > maximum.length) return null;
  if (/[1-9]/.test(digits.slice(wholeLength))) return null;

  const goal = digits.slice(0, wholeLength).padEnd(wholeLength, "0");
  return BigInt(goal) <= BigInt(maximum) ? goal : null;
}

const weeklyGoalKey = "diarioDeEstudio.objetivoSemanal";

function readWeeklyGoal() {
  try {
    const raw = localStorage.getItem(weeklyGoalKey);
    if (raw === null) return { status: "absent" };
    const goal = parseWeeklyGoal(raw);
    return goal === null ? { status: "unavailable" } : { status: "available", goal };
  } catch {
    return { status: "unavailable" };
  }
}

function saveWeeklyGoal(raw) {
  const goal = parseWeeklyGoal(raw);
  if (goal === null) return { status: "invalid" };
  try {
    localStorage.setItem(weeklyGoalKey, goal);
    return { status: "saved", goal };
  } catch {
    return { status: "failed" };
  }
}

function isWeeklyGoalReached(total, goal) {
  return BigInt(total.split(".")[0]) >= BigInt(goal);
}

function formatExactMinutes(value) {
  return value.replace(".", ",");
}

function startWeeklyGoal(onSaved) {
  const section = document.querySelector("#weekly-goal");
  const form = document.querySelector("#weekly-goal-form");
  const input = document.querySelector("#weekly-goal-minutes");
  const totalElement = document.querySelector("#minutos-semana");
  const progress = document.querySelector("#weekly-goal-progress");
  const reached = document.querySelector("#weekly-goal-reached");
  const readError = document.querySelector("#weekly-goal-read-error");
  const saveError = document.querySelector("#weekly-goal-save-error");
  let hasDraft = false;

  function showMessage(element, message) {
    if (element.textContent !== message) element.textContent = message;
  }

  function clearSaveError() {
    showMessage(saveError, "");
    input.removeAttribute("aria-invalid");
  }

  input.addEventListener("input", () => {
    hasDraft = true;
    clearSaveError();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const result = saveWeeklyGoal(input.value);
    if (result.status === "invalid") {
      input.setAttribute("aria-invalid", "true");
      showMessage(saveError, "Introduce un número entero entre 1 y 9 007 199 254 740 991 minutos.");
    } else if (result.status === "failed") {
      input.removeAttribute("aria-invalid");
      showMessage(saveError, "No se ha podido guardar el objetivo semanal.");
    } else {
      hasDraft = false;
      clearSaveError();
      onSaved({ status: "available", goal: result.goal });
      return;
    }
    hasDraft = true;
  });

  return function renderWeeklyGoal(total, goalState) {
    const formattedTotal = total === null ? null : formatExactMinutes(total);
    const goal = goalState.status === "available" ? goalState.goal : "";
    showMessage(totalElement, formattedTotal === null
      ? "Total semanal no disponible"
      : `${formattedTotal} min`);

    let progressMessage = "";
    if (goal) {
      const formattedGoal = formatExactMinutes(goal);
      progressMessage = formattedTotal === null
        ? `Objetivo: ${formattedGoal} minutos. Progreso no disponible.`
        : `${formattedTotal} de ${formattedGoal} minutos`;
    }
    showMessage(progress, progressMessage);
    showMessage(reached, goal && total !== null && isWeeklyGoalReached(total, goal)
      ? "Objetivo alcanzado"
      : "");
    showMessage(readError, goalState.status === "unavailable"
      ? "Objetivo semanal no disponible."
      : "");
    if (!hasDraft && input.value !== goal) input.value = goal;
    section.hidden = false;
  };
}

function contarDiasEstudiadosMes(sesiones, hoy) {
  const fin = fechaLocal(hoy);
  const mes = fin.slice(0, 7);
  const diasEstudiados = new Set();
  for (const sesion of sesiones) {
    if (sesion.fecha.startsWith(`${mes}-`) && sesion.fecha <= fin) {
      diasEstudiados.add(sesion.fecha);
    }
  }
  return diasEstudiados.size;
}

function startHeatMap() {
  const content = document.querySelector("#heat-map-content");
  const table = document.querySelector("#heat-map-table");
  const legend = document.querySelector("#heat-map-legend");
  const error = document.querySelector("#heat-map-error");
  const detail = document.querySelector("#heat-map-detail");
  const fullDate = new Intl.DateTimeFormat("es", { dateStyle: "full" });
  const shortDate = new Intl.DateTimeFormat("es", { day: "numeric", month: "numeric" });
  const weekdays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  let selectedDate = null;
  let cellsByDate = new Map();
  let buttonsByDate = new Map();

  for (const [index, level] of heatMapLevels.entries()) {
    const item = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "study-map-swatch";
    swatch.dataset.level = level.id;
    swatch.setAttribute("aria-hidden", "true");

    const next = heatMapLevels[index + 1];
    let interval = "0 min";
    if (index === 1) interval = `más de 0 y menos de ${next.minimum} min`;
    else if (index > 1 && next) interval = `de ${level.minimum} a menos de ${next.minimum} min`;
    else if (!next) interval = `desde ${level.minimum} min`;
    item.append(swatch, `${level.label}: ${interval}`);
    legend.append(item);
  }

  function asLocalDate(date) {
    const [year, month, day] = date.split("-").map(Number);
    const localDay = new Date(2000, 0, 1, 12);
    localDay.setFullYear(year, month - 1, day);
    return localDay;
  }

  function showDetail(date) {
    buttonsByDate.get(selectedDate)?.removeAttribute("aria-current");
    const cell = cellsByDate.get(date);
    selectedDate = cell ? date : null;
    if (!cell) {
      detail.textContent = "";
      return;
    }

    buttonsByDate.get(date).setAttribute("aria-current", "true");
    const label = fullDate.format(asLocalDate(date));
    const level = heatMapLevels.find(item => item.id === cell.level);
    const message = cell.future
      ? `${label}: día futuro.`
      : `${label}: ${cell.total.replace(".", ",")} min. Nivel: ${level.label.toLowerCase()}.`;
    if (detail.textContent !== message) detail.textContent = message;
  }

  table.addEventListener("click", event => {
    const button = event.target.closest("button[data-date]");
    if (button) showDetail(button.dataset.date);
  });

  function render(sessions, today) {
    if (sessions === null) {
      content.hidden = true;
      error.hidden = false;
      if (!error.textContent) error.textContent = "No se pudo cargar el mapa de estudio";
      return;
    }

    error.hidden = true;
    error.textContent = "";
    content.hidden = false;
    const focusedDate = table.contains(document.activeElement)
      ? document.activeElement.dataset.date
      : null;
    const scroll = table.parentElement;
    const previousScroll = scroll.scrollLeft;
    const weeks = buildHeatMap(sessions, today);
    cellsByDate = new Map();
    buttonsByDate = new Map();
    table.replaceChildren();

    const headings = table.createTHead().insertRow();
    const corner = document.createElement("td");
    headings.append(corner);
    for (const week of weeks) {
      const heading = document.createElement("th");
      heading.scope = "col";
      const monday = asLocalDate(week[0].date);
      heading.textContent = shortDate.format(monday);
      heading.setAttribute("aria-label", `Semana del ${fullDate.format(monday)}`);
      headings.append(heading);
    }

    const body = table.createTBody();
    for (const [dayIndex, weekday] of weekdays.entries()) {
      const row = body.insertRow();
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = weekday;
      row.append(heading);
      for (const week of weeks) {
        const cell = week[dayIndex];
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.date = cell.date;
        const dateLabel = fullDate.format(asLocalDate(cell.date));
        button.setAttribute("aria-label", cell.future ? `${dateLabel}, día futuro` : dateLabel);
        button.setAttribute("aria-controls", detail.id);
        if (cell.future) button.dataset.future = "";
        else button.dataset.level = cell.level;
        row.insertCell().append(button);
        cellsByDate.set(cell.date, cell);
        buttonsByDate.set(cell.date, button);
      }
    }

    showDetail(selectedDate);
    scroll.scrollLeft = previousScroll;
    buttonsByDate.get(focusedDate)?.focus({ preventScroll: true });
  }

  return render;
}

function startDiary() {
  const clave = "diarioDeEstudio.sesiones";
  const formulario = document.querySelector("#formulario");
  const fecha = document.querySelector("#fecha");
  const tema = document.querySelector("#tema");
  const minutos = document.querySelector("#minutos");
  const aviso = document.querySelector("#aviso");
  const lista = document.querySelector("#lista");
  const formatoFecha = new Intl.DateTimeFormat("es", { dateStyle: "long" });
  const renderWeeklyGoal = startWeeklyGoal(actualizar);
  const renderHeatMap = startHeatMap();

  function cargarSesiones() {
    return JSON.parse(localStorage.getItem(clave) || "[]");
  }

  function mostrarSesiones(sesiones, hoy) {
    const racha = calcularRacha(sesiones, hoy);
    document.querySelector("#racha").textContent = `${racha} ${racha === 1 ? "día" : "días"}`;
    const diasMes = contarDiasEstudiadosMes(sesiones, hoy);
    document.querySelector("#dias-mes").textContent = `${diasMes} ${diasMes === 1 ? "día" : "días"}`;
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

  function actualizar(goalState = readWeeklyGoal()) {
    const hoy = new Date();
    const fechaHoy = fechaLocal(hoy);
    if (!fecha.value || fecha.value === fecha.max) fecha.value = fechaHoy;
    fecha.max = fechaHoy;
    let sesiones = null;
    try {
      sesiones = parseHeatMapHistory(localStorage.getItem(clave));
    } catch {
      // The browser may deny access to local storage.
    }
    renderWeeklyGoal(getWeeklyTotal(sesiones, hoy), goalState);
    renderHeatMap(sesiones, hoy);
    if (sesiones === null) {
      aviso.textContent = "No se han podido leer las sesiones guardadas.";
      return;
    }

    try {
      mostrarSesiones(sesiones, hoy);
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

  // Actualiza el resumen también si el diario sigue abierto al cambiar de día.
  function actualizarAlCambiarDeDia() {
    actualizar();
    const medianoche = new Date();
    medianoche.setHours(24, 0, 0, 0);
    setTimeout(actualizarAlCambiarDeDia, medianoche.getTime() - Date.now());
  }

  window.addEventListener("focus", () => actualizar());
  window.addEventListener("storage", () => actualizar());
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) actualizar();
  });
  actualizarAlCambiarDeDia();
}

if (typeof document !== "undefined") startDiary();
