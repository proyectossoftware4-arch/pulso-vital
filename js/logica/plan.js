/**
 * @file js/logica/plan.js
 * @module Logica.Plan
 *
 * Arma el PLAN PERSONALIZADO del usuario a partir de su perfil.
 * Combina las fórmulas de App.Calculos con las reglas de App.Perfiles.
 *
 * Entrada:  perfil del usuario (ver logica/almacen.js)
 * Salida:   objeto plan con metas diarias, proyección y recomendaciones
 */
window.App = window.App || {};

App.Plan = (function () {
  "use strict";

  const C = () => App.Calculos;   // acceso corto (se evalúa al usarse)

  /**
   * Busca un elemento por id en una lista. Lanza error si no existe,
   * para detectar perfiles mal guardados lo antes posible.
   */
  function buscar(lista, id, tipo) {
    const encontrado = lista.find((item) => item.id === id);
    if (!encontrado) throw new Error(`${tipo} desconocido: ${id}`);
    return encontrado;
  }

  /**
   * Distancia diaria sugerida: la del objetivo, ajustada al nivel de actividad
   * para no pedirle 8 km a alguien sedentario desde el primer día.
   */
  function kmSugeridos(objetivo, nivel) {
    const ajuste = { sedentario: 0.5, ligero: 0.75, moderado: 1, alto: 1.15, atleta: 1.3 };
    return C().redondear(objetivo.kmDiarios * (ajuste[nivel.id] || 1), 1);
  }

  /**
   * Genera el plan completo.
   * @param {object} perfil {nombre, edad, sexo, peso, altura, nivel, objetivo, pesoMeta}
   * @returns {object} plan
   */
  function generar(perfil) {
    const nivel = buscar(App.Perfiles.niveles, perfil.nivel, "Nivel");
    const objetivo = buscar(App.Perfiles.objetivos, perfil.objetivo, "Objetivo");

    const imc = C().calcularIMC(perfil.peso, perfil.altura);
    const tmb = C().calcularTMB(perfil);
    const get = C().calcularGET(tmb, nivel.factor);
    const meta = C().calcularMetaCalorica(get, objetivo.ajusteKcal, perfil.sexo);
    const ajusteReal = meta.kcal - get;

    const porId = (id) => App.Alimentos.find((a) => a.id === id);

    return {
      objetivo,
      nivel,
      imc,
      clasificacion: C().clasificarIMC(imc),
      tmb,
      get,
      kcal: meta.kcal,
      kcalLimitadas: meta.limitado,
      macros: C().calcularMacros(meta.kcal, perfil.peso, objetivo.proteinaPorKg),
      agua: C().calcularAgua(perfil.peso, nivel.factor),
      sueno: C().suenoRecomendado(perfil.edad),
      km: kmSugeridos(objetivo, nivel),
      minutosSemana: perfil.objetivo === "rendimiento" ? 300 : 150,
      proyeccion: C().proyectarPeso(perfil.peso, perfil.pesoMeta, ajusteReal),
      comer: objetivo.comer.map(porId).filter(Boolean),
      evitar: objetivo.evitar.map(porId).filter(Boolean),
      consejos: objetivo.consejos,
    };
  }

  /**
   * Consejo del día: rota según la fecha para que cambie cada día
   * pero sea el mismo durante todo el día.
   * @param {object} plan
   * @param {Date} fecha
   */
  function consejoDelDia(plan, fecha = new Date()) {
    const diaDelAnio = Math.floor((fecha - new Date(fecha.getFullYear(), 0, 0)) / 86400000);
    return plan.consejos[diaDelAnio % plan.consejos.length];
  }

  return Object.freeze({ generar, consejoDelDia });
})();
