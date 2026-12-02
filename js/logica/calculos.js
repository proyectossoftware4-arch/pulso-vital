/**
 * @file js/logica/calculos.js
 * @module Logica.Calculos
 *
 * Fórmulas de salud. TODAS son funciones puras: reciben números y
 * retornan números, sin leer ni modificar nada externo. Por eso se
 * pueden probar de forma automática (ver pruebas/calculos.test.js).
 *
 * Referencias:
 *   - IMC y categorías: Organización Mundial de la Salud (OMS).
 *   - Tasa metabólica basal: ecuación de Mifflin-St Jeor (1990).
 *   - Calorías por ejercicio: Compendium of Physical Activities (MET).
 *   - 1 kg de grasa corporal ≈ 7700 kcal (aproximación de uso común).
 *   - Horas de sueño por edad: National Sleep Foundation.
 */
window.App = window.App || {};

App.Calculos = (function () {
  "use strict";

  /** Kilocalorías aproximadas que equivalen a 1 kg de grasa corporal. */
  const KCAL_POR_KG = 7700;

  /** Mínimos de seguridad: por debajo de esto se requiere supervisión médica. */
  const KCAL_MINIMAS = { hombre: 1500, mujer: 1200 };

  /** Mililitros de agua sugeridos por kg de peso corporal. */
  const ML_AGUA_POR_KG = 35;

  /** Tamaño de un vaso en mililitros. */
  const ML_POR_VASO = 250;

  /**
   * Índice de masa corporal.
   * @param {number} pesoKg  peso en kilogramos
   * @param {number} alturaCm estatura en centímetros
   * @returns {number} IMC con un decimal
   */
  function calcularIMC(pesoKg, alturaCm) {
    const alturaM = alturaCm / 100;
    return redondear(pesoKg / (alturaM * alturaM), 1);
  }

  /**
   * Clasifica el IMC según la OMS.
   * @param {number} imc
   * @returns {{etiqueta: string, nivel: string}} nivel sirve para elegir color en la interfaz
   */
  function clasificarIMC(imc) {
    if (imc < 18.5) return { etiqueta: "Bajo peso", nivel: "alerta" };
    if (imc < 25)   return { etiqueta: "Peso saludable", nivel: "bien" };
    if (imc < 30)   return { etiqueta: "Sobrepeso", nivel: "alerta" };
    return { etiqueta: "Obesidad", nivel: "riesgo" };
  }

  /**
   * Tasa metabólica basal (TMB): calorías que gasta el cuerpo en reposo total.
   * Ecuación de Mifflin-St Jeor.
   * @param {{peso:number, altura:number, edad:number, sexo:"hombre"|"mujer"}} perfil
   * @returns {number} kcal por día
   */
  function calcularTMB({ peso, altura, edad, sexo }) {
    const base = 10 * peso + 6.25 * altura - 5 * edad;
    return Math.round(sexo === "hombre" ? base + 5 : base - 161);
  }

  /**
   * Gasto energético total (GET): TMB multiplicada por el factor de actividad.
   * @param {number} tmb
   * @param {number} factorActividad entre 1.2 y 1.9
   * @returns {number} kcal por día
   */
  function calcularGET(tmb, factorActividad) {
    return Math.round(tmb * factorActividad);
  }

  /**
   * Calorías diarias objetivo, con un piso de seguridad.
   * @param {number} get gasto energético total
   * @param {number} ajuste kcal a sumar o restar según el objetivo (ej. -500)
   * @param {"hombre"|"mujer"} sexo
   * @returns {{kcal:number, limitado:boolean}} limitado = true si se aplicó el mínimo
   */
  function calcularMetaCalorica(get, ajuste, sexo) {
    const minimo = KCAL_MINIMAS[sexo] || KCAL_MINIMAS.mujer;
    const propuesta = get + ajuste;
    return propuesta < minimo
      ? { kcal: minimo, limitado: true }
      : { kcal: propuesta, limitado: false };
  }

  /**
   * Reparte las calorías en macronutrientes.
   * Proteína según el objetivo, grasa = 25 % de las calorías, el resto en carbohidratos.
   * @param {number} kcal calorías diarias
   * @param {number} pesoKg
   * @param {number} proteinaPorKg gramos de proteína por kg
   * @returns {{proteina:number, grasa:number, carbos:number}} gramos por día
   */
  function calcularMacros(kcal, pesoKg, proteinaPorKg) {
    const proteina = Math.round(pesoKg * proteinaPorKg);
    const grasa = Math.round((kcal * 0.25) / 9);              // 9 kcal por gramo de grasa
    const kcalRestantes = kcal - proteina * 4 - grasa * 9;    // 4 kcal por gramo de proteína
    const carbos = Math.max(0, Math.round(kcalRestantes / 4)); // 4 kcal por gramo de carbohidrato
    return { proteina, grasa, carbos };
  }

  /**
   * Calorías quemadas en una actividad.
   * @param {number} met valor MET de la actividad
   * @param {number} pesoKg
   * @param {number} minutos duración
   * @returns {number} kcal
   */
  function caloriasEjercicio(met, pesoKg, minutos) {
    return Math.round(met * pesoKg * (minutos / 60));
  }

  /**
   * Agua recomendada al día.
   * @param {number} pesoKg
   * @param {number} factorActividad si es alto (>= 1.725) se suma medio litro
   * @returns {{litros:number, vasos:number}}
   */
  function calcularAgua(pesoKg, factorActividad) {
    const extra = factorActividad >= 1.725 ? 500 : 0;
    const ml = pesoKg * ML_AGUA_POR_KG + extra;
    return { litros: redondear(ml / 1000, 1), vasos: Math.ceil(ml / ML_POR_VASO) };
  }

  /**
   * Horas de sueño recomendadas según la edad.
   * @param {number} edad
   * @returns {{minimo:number, maximo:number}}
   */
  function suenoRecomendado(edad) {
    if (edad < 14) return { minimo: 9, maximo: 11 };
    if (edad < 18) return { minimo: 8, maximo: 10 };
    if (edad < 65) return { minimo: 7, maximo: 9 };
    return { minimo: 7, maximo: 8 };
  }

  /**
   * Estima cuántos días toma llegar al peso meta con el ajuste calórico diario.
   * @param {number} pesoActual
   * @param {number} pesoMeta
   * @param {number} ajusteDiario kcal de diferencia por día (negativo = déficit)
   * @returns {{posible:boolean, dias:number, kgPorSemana:number, mensaje:string}}
   */
  function proyectarPeso(pesoActual, pesoMeta, ajusteDiario) {
    const diferencia = pesoMeta - pesoActual;
    if (Math.abs(diferencia) < 0.1) {
      return { posible: true, dias: 0, kgPorSemana: 0, mensaje: "Ya estás en tu peso meta." };
    }
    // El ajuste debe ir en la misma dirección que la diferencia (bajar con déficit, subir con superávit)
    if (ajusteDiario === 0 || Math.sign(ajusteDiario) !== Math.sign(diferencia)) {
      return { posible: false, dias: 0, kgPorSemana: 0,
               mensaje: "Tu objetivo actual no cambia el peso. Elige 'Bajar de peso' o 'Ganar músculo'." };
    }
    const dias = Math.ceil((Math.abs(diferencia) * KCAL_POR_KG) / Math.abs(ajusteDiario));
    const kgPorSemana = redondear((Math.abs(ajusteDiario) * 7) / KCAL_POR_KG, 2);
    return { posible: true, dias, kgPorSemana, mensaje: "" };
  }

  /**
   * Suma los nutrientes de una lista de comidas registradas.
   * Usa reduce: no modifica la lista original.
   * @param {Array<{kcal:number, proteina:number, carbos:number, grasa:number}>} comidas
   * @returns {{kcal:number, proteina:number, carbos:number, grasa:number}}
   */
  function sumarNutrientes(comidas) {
    return comidas.reduce(
      (total, c) => ({
        kcal: total.kcal + c.kcal,
        proteina: total.proteina + c.proteina,
        carbos: total.carbos + c.carbos,
        grasa: total.grasa + c.grasa,
      }),
      { kcal: 0, proteina: 0, carbos: 0, grasa: 0 }
    );
  }

  /**
   * Porcentaje acotado entre 0 y 100 (para barras y anillos).
   * @param {number} valor
   * @param {number} meta
   * @returns {number}
   */
  function porcentaje(valor, meta) {
    if (!meta) return 0;
    return Math.min(100, Math.max(0, Math.round((valor / meta) * 100)));
  }

  /** Redondea a n decimales. */
  function redondear(numero, decimales) {
    const factor = 10 ** decimales;
    return Math.round(numero * factor) / factor;
  }

  // API pública del módulo
  return Object.freeze({
    KCAL_POR_KG, ML_POR_VASO,
    calcularIMC, clasificarIMC, calcularTMB, calcularGET, calcularMetaCalorica,
    calcularMacros, caloriasEjercicio, calcularAgua, suenoRecomendado,
    proyectarPeso, sumarNutrientes, porcentaje, redondear,
  });
})();
