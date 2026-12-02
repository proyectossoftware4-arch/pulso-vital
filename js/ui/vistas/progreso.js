/**
 * @file js/ui/vistas/progreso.js
 * @module UI.Vistas.Progreso
 *
 * Historial de los últimos 7 días: racha, promedios y gráficas de barras
 * hechas solo con HTML y CSS (sin librerías externas).
 */
window.App = window.App || {};
App.Vistas = App.Vistas || {};

App.Vistas.Progreso = (function () {
  "use strict";

  const I = (n, c) => App.Iconos.svg(n, c);
  const K = () => App.Componentes;
  const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

  /**
   * Gráfica de barras.
   * @param {Array<{fecha:Date, resumen:object}>} dias
   * @param {(resumen:object) => number} valor qué dato graficar
   * @param {number} meta dibuja una línea punteada a esa altura
   * @param {string} color variable CSS
   */
  function grafica(dias, valor, meta, color) {
    const maximo = Math.max(meta * 1.25, ...dias.map((d) => valor(d.resumen)), 1);
    const alturaMeta = (meta / maximo) * 100;
    const columnas = dias.map((d, i) => {
      const v = valor(d.resumen);
      const esHoy = i === dias.length - 1;
      return `<div class="columna" title="${K().numero(v)}">
                <span class="pilar" style="height:0%; background: var(${color}); opacity:${esHoy ? 1 : 0.7}"
                      data-altura="${(v / maximo) * 100}"></span>
                <span class="dia" style="${esHoy ? "color: var(--texto)" : ""}">${esHoy ? "Hoy" : DIAS[d.fecha.getDay()]}</span>
              </div>`;
    }).join("");
    return `<div class="grafica">
              <div class="linea-meta" style="bottom: calc(${alturaMeta}% * .84 + 22px)"><span>meta</span></div>
              ${columnas}</div>`;
  }

  function mostrar(raiz, ctx) {
    const { plan } = ctx;
    const dias = App.Registro.ultimosDias(7);
    const conComida = dias.filter((d) => d.resumen.kcal > 0);
    const promedioKcal = conComida.length
      ? Math.round(conComida.reduce((s, d) => s + d.resumen.kcal, 0) / conComida.length) : 0;
    const minutosSemana = dias.reduce((s, d) => s + d.resumen.minutos, 0);
    const pocosDatos = conComida.length < 2;

    raiz.innerHTML = `
      <header class="encabezado"><div><h1>Progreso</h1><p>Tus últimos 7 días</p></div></header>
      <main class="contenido">
        <section class="tarjeta tarjeta-destacada estadisticas">
          <div><strong>${App.Registro.racha()}</strong><small class="texto-suave">días de racha</small></div>
          <div><strong>${K().numero(promedioKcal)}</strong><small class="texto-suave">kcal promedio</small></div>
          <div><strong>${minutosSemana}</strong><small class="texto-suave">min de ejercicio</small></div>
        </section>

        ${pocosDatos ? `
        <section class="tarjeta centro">
          <p class="texto-suave" style="margin-bottom:12px">${I("info")} Aún hay pocos datos. Registra varios días o carga un ejemplo para ver las gráficas.</p>
          <button class="boton secundario" data-ejemplo>Cargar datos de ejemplo</button>
        </section>` : ""}

        <section class="tarjeta"><h2>${I("fuego")} Calorías</h2>
          ${grafica(dias, (r) => r.kcal, plan.kcal, "--coral")}</section>
        <section class="tarjeta"><h2>${I("agua")} Vasos de agua</h2>
          ${grafica(dias, (r) => r.vasosAgua, plan.agua.vasos, "--cian")}</section>
        <section class="tarjeta"><h2>${I("luna")} Horas de sueño</h2>
          ${grafica(dias, (r) => r.horasSueno || 0, plan.sueno.minimo, "--violeta")}</section>
        <section class="tarjeta"><h2>${I("actividad")} Minutos activos</h2>
          ${K().barra({ etiqueta: `${minutosSemana} de ${plan.minutosSemana} min`, detalle: "esta semana",
                        pct: App.Calculos.porcentaje(minutosSemana, plan.minutosSemana), color: "--verde" })}
          <p class="texto-suave" style="font-size:.85rem">${minutosSemana >= plan.minutosSemana
            ? "¡Cumpliste la recomendación semanal de la OMS!"
            : `Te faltan ${plan.minutosSemana - minutosSemana} minutos para la meta semanal.`}</p></section>
      </main>`;

    // Las barras crecen desde 0 hasta su altura
    requestAnimationFrame(() => requestAnimationFrame(() =>
      raiz.querySelectorAll(".pilar").forEach((p) => { p.style.height = `${p.dataset.altura}%`; })));

    const ejemplo = raiz.querySelector("[data-ejemplo]");
    if (ejemplo) ejemplo.addEventListener("click", () => {
      App.Registro.cargarEjemplo(ctx.perfil.peso);
      K().avisar("Datos de ejemplo cargados");
      ctx.refrescar();
    });
  }

  return Object.freeze({ mostrar });
})();
