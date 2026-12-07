const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const { runInNewContext } = require("node:vm");

const appPath = join(__dirname, "..", "app.js");
const appSource = readFileSync(appPath, "utf8");

function getTotal(sessions, today) {
  return runInNewContext(`${appSource}\ngetWeeklyTotal(sessions, today)`, { sessions, today }, {
    filename: appPath,
  });
}

function parseGoal(raw) {
  return runInNewContext(`${appSource}\nparseWeeklyGoal(raw)`, { raw }, { filename: appPath });
}

const goalKey = "diarioDeEstudio.objetivoSemanal";
const historyKey = "diarioDeEstudio.sesiones";
const history = '[{"fecha":"2026-12-07","minutos":12.5},null,{"fecha":"2026-12-08","tema":"Lectura","minutos":20}]';

function mockGoalStorage({ storedGoal = null, denyAccess = false } = {}) {
  const data = new Map([[historyKey, history]]);
  if (storedGoal !== null) data.set(goalKey, storedGoal);
  const calls = [];
  const storage = {
    failRead: false,
    failWrite: false,
    getItem(key) {
      calls.push(["get", key]);
      if (key === goalKey && this.failRead) throw new Error("Read denied");
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      calls.push(["set", key, value]);
      if (key === goalKey && this.failWrite) throw new Error("Write denied");
      data.set(key, String(value));
    },
  };
  function run(expression, raw) {
    const result = runInNewContext(`${appSource}\n${expression}`, {
      raw,
      get localStorage() {
        if (denyAccess) throw new Error("Storage denied");
        return storage;
      },
    }, { filename: appPath });
    return { ...result };
  }
  return {
    data, calls, storage,
    read: () => run("readWeeklyGoal()"),
    save: raw => run("saveWeeklyGoal(raw)", raw),
  };
}

test("suma todas las sesiones desde el lunes hasta hoy, incluidas las atrasadas", () => {
  const today = new Date(2026, 11, 8, 12);
  const sessions = Object.freeze([
    Object.freeze({ fecha: "2026-12-08", tema: "Lectura", minutos: 20 }),
    Object.freeze({ fecha: "2026-12-07", minutos: 10 }),
    Object.freeze({ fecha: "2026-12-09", minutos: 50 }),
    Object.freeze({ fecha: "2026-12-07", minutos: 5 }),
    Object.freeze({ fecha: "2026-12-06", minutos: 100 }),
  ]);
  const originalSessions = structuredClone(sessions);
  const originalTime = today.getTime();

  assert.equal(getTotal(sessions, today), "35");
  assert.equal(getTotal([{ fecha: "2026-12-07", minutos: 5 }, ...sessions], today), "40");
  assert.deepEqual(sessions, originalSessions);
  assert.equal(today.getTime(), originalTime);
});

test("suma decimales exactamente y no redondea el total", () => {
  const fecha = "2026-12-07";
  const today = new Date(2026, 11, 7, 12);
  for (const [minutes, expected] of [
    [[0.3, 32.3, 27.4], "60"],
    [[59.99999999999999], "59.99999999999999"],
    [[1e-7, 2e-7], "0.0000003"],
    [[1e21, 0.1], "1000000000000000000000.1"],
  ]) {
    assert.equal(getTotal(minutes.map(minutos => ({ fecha, minutos })), today), expected);
  }
});

test("omite registros inválidos sin descartar los válidos de la misma colección", () => {
  const today = new Date(2026, 4, 1, 12);
  const invalid = [
    null,
    {},
    { fecha: "2026-04-31", minutos: 60 },
    ...[0, -5, Infinity, NaN, "5"].map(minutos => ({ fecha: "2026-05-01", minutos })),
  ];
  assert.equal(getTotal([
    { fecha: "2026-04-30", minutos: 10 },
    ...invalid,
    { fecha: "2026-05-01", minutos: 5 },
  ], today), "15");
  assert.equal(getTotal(invalid, today), "0");
});

test("distingue una colección vacía de un historial no disponible", () => {
  const today = new Date(2026, 11, 7, 12);
  assert.equal(getTotal([], today), "0");
  for (const unavailable of [null, {}, "[]"]) {
    assert.equal(getTotal(unavailable, today), null);
  }
});

test("el intervalo semanal continúa a través del cambio de mes y de año", () => {
  const today = new Date(2026, 0, 1, 0, 30);
  const sessions = [
    { fecha: "2025-12-28", minutos: 100 },
    { fecha: "2025-12-29", minutos: 10 },
    { fecha: "2025-12-31", minutos: 5 },
    { fecha: "2026-01-01", minutos: 20 },
    { fecha: "2026-01-02", minutos: 50 },
  ];
  assert.equal(getTotal(sessions, today), "35");
});

for (const [month, monday, previousMonday, sundayDate, mondayDate, change] of [
  [2, 30, "2026-03-23", "2026-03-29", "2026-03-30", "adelanto"],
  [9, 26, "2026-10-19", "2026-10-25", "2026-10-26", "atraso"],
]) {
  test(`el domingo de ${change} horario cuenta hasta el lunes local a las 00:30`, () => {
    const sunday = new Date(2026, month, monday - 1, 23, 59);
    const earlyMonday = new Date(2026, month, monday, 0, 30);
    const previousWeek = [
      { fecha: previousMonday, minutos: 10 },
      { fecha: sundayDate, minutos: 20 },
    ];
    const sessions = [...previousWeek, { fecha: mondayDate, minutos: 5 }];

    assert.equal(getTotal(sessions, sunday), "30");
    assert.equal(getTotal(previousWeek, earlyMonday), "0");
    assert.equal(getTotal(sessions, earlyMonday), "5");
  });
}

test("valida metas enteras y devuelve su texto canónico", () => {
  for (const [raw, expected] of [
    ["1", "1"],
    ["120", "120"],
    ["9007199254740991", "9007199254740991"],
    ["  +000120,000  ", "120"],
    ["12.0", "12"],
    ["12,5e1", "125"],
    [".1e+1", "1"],
    ["100E-2", "1"],
    ["9,007199254740991e15", "9007199254740991"],
    ["1e00000000000000000000001", "10"],
  ]) {
    assert.equal(parseGoal(raw), expected, raw);
  }
});

test("rechaza metas vacías, no numéricas, no finitas o no positivas", () => {
  for (const raw of [
    "", " \t", "texto", "NaN", "Infinity", "0", "0e99", "-1",
    "0x10", "1 000", "1,2.0", "1e", null, 120,
  ]) {
    assert.equal(parseGoal(raw), null, String(raw));
  }
});

test("rechaza fracciones no nulas y metas fuera del límite sin redondearlas", () => {
  for (const raw of [
    "12,5", "1.00000000000000001", "0,99999999999999999", "9007199254740991.1",
    "1e-9999", "1e9999", "1e-9999999999999999999999", "1e9999999999999999999999",
    "10001e-4", "9007199254740992", "9007199254740993", "90071992547409930e-1",
  ]) {
    assert.equal(parseGoal(raw), null, raw);
  }
});

test("formatea el total exacto y distingue inferior, igualdad y exceso", () => {
  const fecha = "2026-12-07";
  const today = new Date(2026, 11, 7, 12);
  for (const [minutes, goal, expectedText, expectedReached] of [
    [[0.3, 32.3, 27.4], "60", "60", true],
    [[59.99999999999999], "60", "59,99999999999999", false],
    [[75], "60", "75", true],
    [[75], "90", "75", false],
    [[75, 0.1], "60", "75,1", true],
    [[9007199254740990, 0.99], "9007199254740991", "9007199254740990,99", false],
    [[1e21, 0.1], "9007199254740991", "1000000000000000000000,1", true],
    [[], "1", "0", false],
  ]) {
    const total = getTotal(minutes.map(minutos => ({ fecha, minutos })), today);
    const result = runInNewContext(`${appSource}\n({
      text: formatExactMinutes(total),
      reached: isWeeklyGoalReached(total, goal),
    })`, { total, goal }, { filename: appPath });
    assert.equal(result.text, expectedText);
    assert.equal(result.reached, expectedReached);
  }
});

test("distingue la ausencia de meta de un valor guardado válido o ilegible", () => {
  for (const [storedGoal, expected] of [
    [null, { status: "absent" }],
    ["9007199254740991", { status: "available", goal: "9007199254740991" }],
    ["", { status: "unavailable" }],
    ["texto", { status: "unavailable" }],
    ["9007199254740993", { status: "unavailable" }],
  ]) {
    const { read, calls, data } = mockGoalStorage({ storedGoal });
    assert.deepEqual(read(), expected);
    assert.deepEqual(calls, [["get", goalKey]]);
    assert.equal(data.get(historyKey), history);
  }
});

test("detecta el fallo de lectura de la meta y el acceso denegado al almacenamiento", () => {
  const { read, save, storage, data } = mockGoalStorage({ storedGoal: "120" });
  storage.failRead = true;
  assert.deepEqual(read(), { status: "unavailable" });
  assert.equal(storage.getItem(historyKey), history);
  assert.deepEqual(save("60"), { status: "saved", goal: "60" });
  assert.equal(data.get(historyKey), history);

  const denied = mockGoalStorage({ denyAccess: true });
  assert.deepEqual(denied.read(), { status: "unavailable" });
  assert.deepEqual(denied.save("120"), { status: "failed" });
  assert.deepEqual(denied.calls, []);
});

test("fija y edita la meta canónica exacta sin tocar el historial", () => {
  const { read, save, calls, data } = mockGoalStorage();
  assert.deepEqual(save("  +000120,000  "), { status: "saved", goal: "120" });
  assert.deepEqual(read(), { status: "available", goal: "120" });
  assert.deepEqual(save("9,007199254740991e15"), { status: "saved", goal: "9007199254740991" });
  assert.deepEqual(read(), { status: "available", goal: "9007199254740991" });
  assert.deepEqual(calls, [
    ["set", goalKey, "120"], ["get", goalKey],
    ["set", goalKey, "9007199254740991"], ["get", goalKey],
  ]);
  assert.equal(data.get(historyKey), history);
});

test("los intentos inválidos y las escrituras fallidas no confirman una meta nueva", () => {
  for (const storedGoal of [null, "120"]) {
    const { read, save, calls, data, storage } = mockGoalStorage({ storedGoal });
    const expected = storedGoal
      ? { status: "available", goal: storedGoal }
      : { status: "absent" };
    for (const raw of ["", "12,5", "9007199254740993"]) {
      assert.deepEqual(save(raw), { status: "invalid" });
    }
    assert.deepEqual(calls, []);
    assert.deepEqual(read(), expected);

    storage.failWrite = true;
    assert.deepEqual(save("60"), { status: "failed" });
    assert.deepEqual(read(), expected);
    assert.deepEqual(calls, [["get", goalKey], ["set", goalKey, "60"], ["get", goalKey]]);
    assert.equal(data.get(historyKey), history);
  }
});
