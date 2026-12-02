/**
 * @file js/ui/vistas/actividad.js
 * @module UI.Vistas.Actividad
 *
 * Registro de ejercicio: distancia y minutos del día frente a la meta,
 * lista de actividades y formulario con cálculo de calorías EN VIVO.
 */
window.App = window.App || {};
App.Vistas = App.Vistas || {};

App.Vistas.Actividad = (function () {
  "use strict";

  const I = (n, c) => App.Iconos.svg(n, c);
  const K = () => App.Componentes;

  function mostrar(raiz, ctx) {
    const { plan } = ctx;
    const registro = App.Registro.delDia();
    const r = App.Registro.resumir(registro);
    const minutosMetaDia = Math.round(plan.minutosSemana / 7);

    const filas = registro.ejercicios.map((e) => {
      const tipo = App.Ejercicios.find((x) => x.id === e.ejercicioId);
      return `
        <li><span class="burbuja boton-icono" style="color: var(--amarillo)">${I(tipo ? tipo.icono : "actividad")}</span>
          <div class="info"><strong>${e.nombre}</strong>
            <small>${e.minutos} min${e.km ? ` · ${K().numero(e.km)} km` : ""}</small></div>
          <span class="cifra" style="color: var(--naranja)">${e.kcal} kcal</span>
          <button class="boton-icono" data-borrar="${e.id}" aria-label="Eliminar ${e.nombre}">${I("basura")}</button></li>`;
    }).join("");

    raiz.innerHTML = `
      <header class="encabezado"><div><h1>Actividad</h1><p>Muévete a tu ritmo</p></div>
        <button class="boton-icono" data-agregar aria-label="Agregar ejercicio">${I("mas")}</button></header>
      <main class="contenido">
        <section class="tarjeta">
          ${K().barra({ etiqueta: `${K().numero(r.km)} km`, detalle: `meta ${plan.km} km`,
                        pct: App.Calculos.porcentaje(r.km, plan.km), color: "--amarillo" })}
          ${K().barra({ etiqueta: `${r.minutos} min`, detalle: `meta ${minutosMetaDia} min al día`,
                        pct: App.Calculos.porcentaje(r.minutos, minutosMetaDia), color: "--cian" })}
          ${K().barra({ etiqueta: `${r.quemadas} kcal`, detalle: "quemadas hoy",
                        pct: App.Calculos.porcentaje(r.quemadas, 400), color: "--naranja" })}
        </section>
        <button class="boton ancho" data-agregar>${I("mas")} Registrar ejercicio</button>
        <h3 class="titulo-seccion">Hoy</h3>
        <section class="tarjeta"><ul class="lista">${filas || `<li class="vacio">Aún no registras actividad. ¡Una caminata cuenta!</li>`}</ul></section>
        <p class="aviso-medico">Calorías estimadas con valores MET del Compendium of Physical Activities.</p>
      </main>`;

    raiz.addEventListener("click", (e) => {
      if (e.target.closest("[data-agregar]")) abrirAgregar(ctx);
      const borrar = e.target.closest("[data-borrar]");
      if (borrar) {
        App.Registro.eliminar("ejercicios", borrar.dataset.borrar);
        K().avisar("Actividad eliminada", "basura");
        ctx.refrescar();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Hoja: registrar ejercicio
  // ---------------------------------------------------------------------------
  function abrirAgregar(ctx) {
    const estado = { ejercicio: App.Ejercicios[0], minutos: 30, km: 2 };

    K().abrirHoja(`
      <h2>${I("actividad")} Registrar ejercicio</h2>
      <div class="opciones" data-tipos>
        ${App.Ejercicios.map((e) => `
          <button class="opcion" data-tipo="${e.id}" style="padding:10px">
            <div class="burbuja" style="background: var(--naranja); width:32px; height:32px; margin-bottom:4px">${I(e.icono)}</div>
            <strong style="font-size:.82rem">${e.nombre}</strong></button>`).join("")}
      </div>
      <div class="campo" style="margin-top:14px"><label>Duración: <strong data-minutos>30</strong> minutos</label>
        <input type="range" min="5" max="180" step="5" value="30" data-rango="minutos" aria-label="Minutos"></div>
      <div class="campo" data-campo-km><label>Distancia: <strong data-km>2</strong> km</label>
        <input type="range" min="0.5" max="42" step="0.5" value="2" data-rango="km" aria-label="Kilómetros"></div>
      <div class="estimado">Quemarás aproximadamente<br><strong data-kcal>0</strong> kcal</div>
      <button class="boton ancho" data-guardar>Guardar actividad</button>`, (hoja) => {

      const pintar = () => {
        const { ejercicio, minutos, km } = estado;
        hoja.querySelectorAll("[data-tipo]").forEach((b) => b.classList.toggle("activa", b.dataset.tipo === ejercicio.id));
        hoja.querySelector("[data-minutos]").textContent = minutos;
        hoja.querySelector("[data-km]").textContent = km;
        hoja.querySelector("[data-campo-km]").classList.toggle("oculto", !ejercicio.conDistancia);
        hoja.querySelector("[data-kcal]").textContent =
          App.Calculos.caloriasEjercicio(ejercicio.met, ctx.perfil.peso, minutos);
      };

      hoja.querySelectorAll("[data-rango]").forEach((rango) =>
        rango.addEventListener("input", () => { estado[rango.dataset.rango] = Number(rango.value); pintar(); }));

      hoja.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.tipo) { estado.ejercicio = App.Ejercicios.find((x) => x.id === b.dataset.tipo); pintar(); }
        if (b.hasAttribute("data-guardar")) {
          const antes = App.Registro.resumir(App.Registro.delDia()).km;
          const r = App.Registro.resumir(
            App.Registro.agregarEjercicio(estado.ejercicio, estado.minutos, estado.km, ctx.perfil.peso));
          K().cerrarHoja();
          if (antes < ctx.plan.km && r.km >= ctx.plan.km) { K().celebrar(); K().avisar("¡Meta de distancia cumplida!", "trofeo"); }
          else K().avisar(`${estado.ejercicio.nombre} registrado`);
          ctx.refrescar();
        }
      });
      pintar();
    });
  }

  return Object.freeze({ mostrar, abrirAgregar });
})();
