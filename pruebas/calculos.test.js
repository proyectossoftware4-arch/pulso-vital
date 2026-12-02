/**
 * @file pruebas/calculos.test.js
 * Pruebas automáticas de la capa lógica con el corredor de pruebas de Node.
 *
 * Ejecución (desde la carpeta del proyecto):
 *   node --test pruebas/calculos.test.js
 *
 * Simulamos "window" y "localStorage" para cargar los módulos fuera del navegador.
 */
const test = require("node:test");
const assert = require("node:assert/strict");

globalThis.window = globalThis;
const almacen = {};
globalThis.localStorage = {
  getItem: (k) => (k in almacen ? almacen[k] : null),
  setItem: (k, v) => { almacen[k] = String(v); },
  removeItem: (k) => { delete almacen[k]; },
};

["datos/alimentos", "datos/ejercicios", "datos/perfiles",
 "logica/calculos", "logica/plan", "logica/almacen", "logica/registro"]
  .forEach((m) => require(`../js/${m}.js`));

const C = App.Calculos;
const perfil = { nombre: "Ana", edad: 30, sexo: "mujer", peso: 70, altura: 165,
                 nivel: "ligero", objetivo: "perder", pesoMeta: 64 };

test("IMC y su clasificación", () => {
  assert.equal(C.calcularIMC(70, 175), 22.9);
  assert.equal(C.clasificarIMC(22.9).etiqueta, "Peso saludable");
  assert.equal(C.clasificarIMC(31).nivel, "riesgo");
});

test("TMB con Mifflin-St Jeor", () => {
  // 10*70 + 6.25*165 - 5*30 - 161 = 1420.25
  assert.equal(C.calcularTMB(perfil), 1420);
  assert.equal(C.calcularTMB({ ...perfil, sexo: "hombre" }), 1586);
});

test("la meta calórica nunca baja del mínimo seguro", () => {
  assert.deepEqual(C.calcularMetaCalorica(1500, -500, "mujer"), { kcal: 1200, limitado: true });
  assert.deepEqual(C.calcularMetaCalorica(2500, -500, "hombre"), { kcal: 2000, limitado: false });
});

test("macros suman aproximadamente las calorías", () => {
  const m = C.calcularMacros(2000, 70, 1.6);
  const total = m.proteina * 4 + m.carbos * 4 + m.grasa * 9;
  assert.ok(Math.abs(total - 2000) < 10);
});

test("calorías de ejercicio por MET", () => {
  assert.equal(C.caloriasEjercicio(3.5, 70, 60), 245);
});

test("proyección de peso", () => {
  const p = C.proyectarPeso(70, 64, -500);
  assert.equal(p.dias, 93);           // 6 kg * 7700 / 500
  assert.equal(C.proyectarPeso(70, 64, 300).posible, false);
});

test("sueño recomendado por edad", () => {
  assert.deepEqual(C.suenoRecomendado(16), { minimo: 8, maximo: 10 });
  assert.deepEqual(C.suenoRecomendado(30), { minimo: 7, maximo: 9 });
});

test("el plan se genera para todos los objetivos y niveles", () => {
  for (const o of App.Perfiles.objetivos) {
    for (const n of App.Perfiles.niveles) {
      const plan = App.Plan.generar({ ...perfil, objetivo: o.id, nivel: n.id });
      assert.ok(plan.kcal >= 1200);
      assert.equal(plan.comer.length, o.comer.length, `alimento inexistente en ${o.id}`);
      assert.equal(plan.evitar.length, o.evitar.length, `alimento inexistente en ${o.id}`);
    }
  }
});

test("registro diario: comidas, agua y eliminación", () => {
  App.Almacen.borrarTodo();
  const arepa = App.Alimentos.find((a) => a.id === "arepa");
  let r = App.Registro.agregarComida(arepa, 2, "desayuno");
  assert.equal(r.comidas[0].kcal, 360);
  App.Registro.cambiarAgua(+1);
  r = App.Registro.cambiarAgua(-5);
  assert.equal(r.vasosAgua, 0);
  r = App.Registro.eliminar("comidas", r.comidas[0].id);
  assert.equal(r.comidas.length, 0);
});

test("datos de ejemplo generan una racha", () => {
  App.Almacen.borrarTodo();
  App.Registro.cargarEjemplo(70);
  assert.equal(App.Registro.racha(), 6);
  assert.equal(App.Registro.ultimosDias(7).length, 7);
});
