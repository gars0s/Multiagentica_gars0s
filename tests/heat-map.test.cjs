const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const { runInNewContext } = require("node:vm");

const appPath = join(__dirname, "..", "app.js");
const appSource = readFileSync(appPath, "utf8");

function runLogic(expression, inputs = {}) {
  const result = runInNewContext(`${appSource}\n${expression}`, inputs, {
    filename: appPath,
  });
  return structuredClone(result);
}

function getDates(today) {
  return runLogic("getHeatMapDates(today)", { today });
}

test("la ventana tiene 84 fechas únicas, de lunes a domingo, y no modifica hoy", () => {
  const today = new Date(2026, 11, 6, 14, 30);
  const originalTime = today.getTime();
  const { weeks, firstDate, lastDate, todayDate } = getDates(today);

  assert.equal(weeks.length, 12);
  assert.ok(weeks.every(week => week.length === 7));
  assert.equal(new Set(weeks.flat()).size, 84);
  assert.equal(firstDate, "2026-09-14");
  assert.equal(lastDate, "2026-12-06");
  assert.equal(todayDate, lastDate);
  assert.equal(weeks[0][0], firstDate);
  assert.ok(!weeks.flat().includes("2026-09-13"));
  assert.deepEqual(weeks[11], [
    "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03",
    "2026-12-04", "2026-12-05", "2026-12-06",
  ]);
  assert.equal(today.getTime(), originalTime);
});

test("el lunes desplaza una semana y el miércoles solo cambia el límite de hoy", () => {
  const sunday = getDates(new Date(2026, 11, 6, 23, 59));
  const monday = getDates(new Date(2026, 11, 7, 0, 0));
  const tuesday = getDates(new Date(2026, 11, 8, 23, 59));
  const wednesday = getDates(new Date(2026, 11, 9, 0, 0));

  assert.deepEqual(monday.weeks.slice(0, 11), sunday.weeks.slice(1));
  assert.deepEqual(tuesday.weeks, wednesday.weeks);
  assert.equal(tuesday.todayDate, "2026-12-08");
  assert.equal(wednesday.todayDate, "2026-12-09");
  assert.equal(wednesday.lastDate, "2026-12-13");
});

test("a las 00:30 se usa el día local y la semana cruza el cambio de año", () => {
  const { weeks, todayDate } = getDates(new Date(2026, 0, 1, 0, 30));

  assert.equal(todayDate, "2026-01-01");
  assert.deepEqual(weeks[11], [
    "2025-12-29", "2025-12-30", "2025-12-31", "2026-01-01",
    "2026-01-02", "2026-01-03", "2026-01-04",
  ]);
});

test("incluye el 29 de febrero en su orden sin saltos", () => {
  const { weeks, todayDate } = getDates(new Date(2024, 1, 29, 0, 30));

  assert.equal(todayDate, "2024-02-29");
  assert.deepEqual(weeks[11], [
    "2024-02-26", "2024-02-27", "2024-02-28", "2024-02-29",
    "2024-03-01", "2024-03-02", "2024-03-03",
  ]);
});

test("conserva los días de calendario en los cambios de hora de marzo y octubre", () => {
  const spring = getDates(new Date(2026, 2, 30, 0, 30));
  const autumn = getDates(new Date(2026, 9, 26, 0, 30));

  assert.deepEqual(spring.weeks[10].slice(-2), ["2026-03-28", "2026-03-29"]);
  assert.equal(spring.weeks[11][0], "2026-03-30");
  assert.deepEqual(autumn.weeks[10].slice(-2), ["2026-10-24", "2026-10-25"]);
  assert.equal(autumn.weeks[11][0], "2026-10-26");
});

test("distingue historial ausente, colección legible y contenido ilegible", () => {
  for (const raw of [null, "[]"]) {
    assert.deepEqual(runLogic("parseHeatMapHistory(raw)", { raw }), []);
  }
  const saved = [{ fecha: "2026-12-01", tema: "Lectura", minutos: 15 }];
  assert.deepEqual(runLogic("parseHeatMapHistory(raw)", { raw: JSON.stringify(saved) }), saved);
  for (const raw of ["", " ", "{", "null", "{}", "42", '"sesiones"']) {
    assert.equal(runLogic("parseHeatMapHistory(raw)", { raw }), null);
  }
});

test("lee una sesión guardada en el formato del diario sin modificarla", () => {
  const session = Object.freeze({ fecha: "2024-02-29", tema: "Lectura", minutos: 15.25 });
  assert.deepEqual(runLogic("normalizeHeatMapSession(session)", { session }), {
    date: "2024-02-29", minutes: 15.25,
  });
  assert.deepEqual(session, { fecha: "2024-02-29", tema: "Lectura", minutos: 15.25 });
});

test("omite registros sin fecha real o minutos finitos y positivos", () => {
  const invalid = [
    null, false, "sesión", {}, { minutos: 15 }, { fecha: "2026-12-01" },
    ...["2025-02-29", "2026-04-31", "2026-13-01", "2026-00-01", "2026-12-1", "0000-01-01"]
      .map(fecha => ({ fecha, minutos: 15 })),
    ...[0, -1, "15", NaN, Infinity, null].map(minutos => ({ fecha: "2026-12-01", minutos })),
  ];
  assert.deepEqual(
    runLogic("invalid.map(normalizeHeatMapSession)", { invalid }),
    invalid.map(() => null),
  );
});

test("suma decimales exactamente, incluso en notación científica", () => {
  for (const [minutes, total] of [
    [[], "0"],
    [[14.7, 0.1, 0.2], "15"],
    [[0.001, 0.0025], "0.0035"],
    [[1e-7, 2e-7], "0.0000003"],
    [[1e21, 0.1], "1000000000000000000000.1"],
    [[0.98, 0.03], "1.01"],
  ]) {
    assert.equal(runLogic("sumDecimalMinutes(minutes)", { minutes }), total);
  }
});

test("clasifica usando el total exacto a ambos lados de los umbrales", () => {
  const totals = [
    "0", "0.0001", "14.999999999999999999", "15", "15.0001",
    "29.9999", "30", "30.0001", "59.9999", "60", "60.0001",
  ];
  assert.deepEqual(runLogic("totals.map(getHeatMapLevel)", { totals }), [
    "none", "light", "light", "medium", "medium",
    "medium", "strong", "strong", "strong", "maximum", "maximum",
  ]);
});

test("construye las celdas del mapa sin modificar ni ordenar el historial", () => {
  const today = new Date(2026, 11, 2, 0, 30);
  const sessions = Object.freeze([
    Object.freeze({ fecha: "2026-12-03", minutos: 50 }),
    Object.freeze({ fecha: "2026-09-14", minutos: 14.7 }),
    Object.freeze({ fecha: "2026-09-13", minutos: 100 }),
    Object.freeze({ fecha: "2026-09-14", minutos: 0.1 }),
    null,
    Object.freeze({ fecha: "2026-12-02", minutos: 30 }),
    Object.freeze({ fecha: "2026-09-14", minutos: 0.2 }),
  ]);
  const weeks = runLogic("buildHeatMap(sessions, today)", { sessions, today });
  assert.equal(weeks.length, 12);
  assert.deepEqual(weeks[0][0], { date: "2026-09-14", total: "15", level: "medium" });
  assert.deepEqual(weeks[11].slice(1, 4), [
    { date: "2026-12-01", total: "0", level: "none" },
    { date: "2026-12-02", total: "30", level: "strong" },
    { date: "2026-12-03", future: true },
  ]);
  assert.ok(!weeks.flat().some(cell => cell.date === "2026-09-13"));
});

test("una sesión atrasada cambia su propio día; un historial vacío conserva las 12 semanas", () => {
  const today = new Date(2026, 11, 2, 0, 30);
  const before = runLogic("buildHeatMap([], today)", { today });
  const after = runLogic('buildHeatMap([{ fecha: "2026-12-01", minutos: 60 }], today)', { today });

  assert.equal(before.flat().length, 84);
  assert.ok(before.flat().every(cell => cell.future || cell.total === "0"));
  assert.deepEqual(after[11][1], { date: "2026-12-01", total: "60", level: "maximum" });
  assert.deepEqual(before[11][0], after[11][0]);
});
