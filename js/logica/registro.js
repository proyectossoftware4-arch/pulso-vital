/**
 * @file js/logica/registro.js
 * @module Logica.Registro
 *
 * Operaciones sobre el REGISTRO DIARIO: comidas, ejercicios, agua y sueño.
 * Cada operación lee los registros, aplica el cambio y los guarda.
 *
 * Estructura de un registro del día:
 *   {
 *     comidas:    [{ id, alimentoId, nombre, momento, porciones, kcal, proteina, carbos, grasa }],
 *     ejercicios: [{ id, ejercicioId, nombre, minutos, km, kcal }],
 *     vasosAgua:  number,
 *     horasSueno: number | null
 *   }
 */
window.App = window.App || {};

App.Registro = (function () {
  "use strict";

  /** Fecha local en formato AAAA-MM-DD (evita desfases por zona horaria). */
  function claveFecha(fecha = new Date()) {
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return `${fecha.getFullYear()}-${mes}-${dia}`;
  }

  function registroVacio() {
    return { comidas: [], ejercicios: [], vasosAgua: 0, horasSueno: null };
  }

  /** Identificador único corto para cada elemento registrado. */
  function nuevoId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /** Lee el registro de una fecha (o uno vacío si no existe). */
  function delDia(fecha = new Date()) {
    const registros = App.Almacen.obtenerRegistros();
    return registros[claveFecha(fecha)] || registroVacio();
  }

  /**
   * Aplica una modificación al registro de HOY y lo guarda.
   * @param {(registro:object) => void} cambio función que modifica el registro
   * @returns {object} el registro actualizado
   */
  function modificarHoy(cambio) {
    const registros = App.Almacen.obtenerRegistros();
    const clave = claveFecha();
    const registro = registros[clave] || registroVacio();
    cambio(registro);
    registros[clave] = registro;
    App.Almacen.guardarRegistros(registros);
    return registro;
  }

  /**
   * Agrega una comida multiplicando los valores del alimento por las porciones.
   * @param {object} alimento elemento de App.Alimentos
   * @param {number} porciones puede ser decimal (0.5, 1.5...)
   * @param {string} momento desayuno | almuerzo | cena | snack
   */
  function agregarComida(alimento, porciones, momento) {
    const por = (valor) => Math.round(valor * porciones);
    return modificarHoy((r) => r.comidas.push({
      id: nuevoId(), alimentoId: alimento.id, nombre: alimento.nombre, momento, porciones,
      kcal: por(alimento.kcal), proteina: por(alimento.proteina),
      carbos: por(alimento.carbos), grasa: por(alimento.grasa),
    }));
  }

  /**
   * Agrega un ejercicio y calcula las calorías con el peso del usuario.
   * @param {object} ejercicio elemento de App.Ejercicios
   * @param {number} minutos
   * @param {number} km 0 si no aplica
   * @param {number} pesoKg
   */
  function agregarEjercicio(ejercicio, minutos, km, pesoKg) {
    return modificarHoy((r) => r.ejercicios.push({
      id: nuevoId(), ejercicioId: ejercicio.id, nombre: ejercicio.nombre, minutos,
      km: ejercicio.conDistancia ? km : 0,
      kcal: App.Calculos.caloriasEjercicio(ejercicio.met, pesoKg, minutos),
    }));
  }

  /** Elimina una comida o un ejercicio por su id. */
  function eliminar(tipo, id) {
    return modificarHoy((r) => { r[tipo] = r[tipo].filter((item) => item.id !== id); });
  }

  /** Suma (o resta) vasos de agua; nunca baja de 0. */
  function cambiarAgua(delta) {
    return modificarHoy((r) => { r.vasosAgua = Math.max(0, r.vasosAgua + delta); });
  }

  function guardarSueno(horas) {
    return modificarHoy((r) => { r.horasSueno = horas; });
  }

  /**
   * Resumen de un día: totales listos para mostrar.
   * @param {object} registro
   */
  function resumir(registro) {
    const nutrientes = App.Calculos.sumarNutrientes(registro.comidas);
    const quemadas = registro.ejercicios.reduce((total, e) => total + e.kcal, 0);
    const km = registro.ejercicios.reduce((total, e) => total + (e.km || 0), 0);
    const minutos = registro.ejercicios.reduce((total, e) => total + e.minutos, 0);
    return { ...nutrientes, quemadas, km: App.Calculos.redondear(km, 1), minutos,
             vasosAgua: registro.vasosAgua, horasSueno: registro.horasSueno };
  }

  /**
   * Resúmenes de los últimos n días, del más antiguo al más reciente.
   * @param {number} n
   * @returns {Array<{fecha:Date, clave:string, resumen:object}>}
   */
  function ultimosDias(n = 7) {
    const registros = App.Almacen.obtenerRegistros();
    return Array.from({ length: n }, (_, i) => {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - (n - 1 - i));
      const clave = claveFecha(fecha);
      return { fecha, clave, resumen: resumir(registros[clave] || registroVacio()) };
    });
  }

  /**
   * Racha: días seguidos (terminando hoy o ayer) con al menos una comida registrada.
   */
  function racha() {
    const registros = App.Almacen.obtenerRegistros();
    const tieneDatos = (fecha) => (registros[claveFecha(fecha)]?.comidas.length || 0) > 0;
    const fecha = new Date();
    if (!tieneDatos(fecha)) fecha.setDate(fecha.getDate() - 1);   // hoy aún puede estar vacío
    let dias = 0;
    while (tieneDatos(fecha) && dias < 365) {
      dias += 1;
      fecha.setDate(fecha.getDate() - 1);
    }
    return dias;
  }

  /**
   * Llena los 6 días anteriores con datos de ejemplo para ver las gráficas.
   * No toca el día de hoy.
   * @param {number} pesoKg
   */
  function cargarEjemplo(pesoKg) {
    const registros = App.Almacen.obtenerRegistros();
    const menu = [["avena", 1, "desayuno"], ["huevo", 2, "desayuno"], ["arroz", 1, "almuerzo"],
                  ["pollo", 1, "almuerzo"], ["ensalada", 1, "almuerzo"], ["banano", 1, "snack"],
                  ["arepa", 1, "cena"], ["queso", 1, "cena"]];
    for (let i = 1; i <= 6; i += 1) {
      const fecha = new Date();
      fecha.setDate(fecha.getDate() - i);
      const variacion = 0.8 + ((i * 37) % 5) / 10;            // 0.8 a 1.2, sin azar
      const comidas = menu.map(([id, porciones, momento]) => {
        const a = App.Alimentos.find((x) => x.id === id);
        const p = porciones * variacion;
        return { id: nuevoId(), alimentoId: id, nombre: a.nombre, momento, porciones: p,
                 kcal: Math.round(a.kcal * p), proteina: Math.round(a.proteina * p),
                 carbos: Math.round(a.carbos * p), grasa: Math.round(a.grasa * p) };
      });
      const caminar = App.Ejercicios[0];
      const minutos = 20 + (i % 3) * 15;
      registros[claveFecha(fecha)] = {
        comidas,
        ejercicios: [{ id: nuevoId(), ejercicioId: "caminar", nombre: caminar.nombre, minutos,
                       km: App.Calculos.redondear(minutos / 12, 1),
                       kcal: App.Calculos.caloriasEjercicio(caminar.met, pesoKg, minutos) }],
        vasosAgua: 4 + (i % 4),
        horasSueno: 6 + (i % 3),
      };
    }
    App.Almacen.guardarRegistros(registros);
  }

  return Object.freeze({
    claveFecha, delDia, agregarComida, agregarEjercicio, eliminar, cambiarAgua,
    guardarSueno, resumir, ultimosDias, racha, cargarEjemplo,
  });
})();
