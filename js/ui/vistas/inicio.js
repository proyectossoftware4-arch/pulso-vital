/**
 * @file js/ui/vistas/inicio.js
 * @module UI.Vistas.Inicio
 *
 * Pantalla principal: calorías restantes, 4 anillos de progreso
 * (comida, agua, actividad, sueño), acciones rápidas y consejo del día.
 */
window.App = window.App || {};
App.Vistas = App.Vistas || {};

App.Vistas.Inicio = (function () {
  "use strict";

  const I = (n, c) => App.Iconos.svg(n, c);
  const K = () => App.Componentes;

  /** Saludo según la hora del día. */
  function saludo() {
    const hora = new Date().getHours();
    if (hora < 12) return "Buenos días";
    if (hora < 19) return "Buenas tardes";
    return "Buenas noches";
  }

  /**
   * @param {HTMLElement} raiz
   * @param {{perfil:object, plan:object, refrescar:Function, navegar:Function}} ctx
   */
  function mostrar(raiz, ctx) {
    const { perfil, plan } = ctx;
    const r = App.Registro.resumir(App.Registro.delDia());
    const restantes = plan.kcal - r.kcal + r.quemadas;
    const C = App.Calculos;

    raiz.innerHTML = `
      <header class="encabezado">
        <div><p>${saludo()},</p><h1>${K().escapar(perfil.nombre)}</h1></div>
        <button class="avatar" data-accion="perfil" aria-label="Mi perfil">${K().escapar(perfil.nombre[0].toUpperCase())}</button>
      </header>
      <main class="contenido">
        <section class="tarjeta tarjeta-destacada">
          <div class="resumen-kcal">
            <div><span class="texto-suave">${restantes >= 0 ? "Te quedan" : "Te pasaste por"}</span>
              <div class="grande">${K().numero(Math.abs(restantes))}</div><span class="texto-suave">kilocalorías hoy</span></div>
            ${I("fuego", "grande")}
          </div>
          <div class="ecuacion">
            <div><strong>${K().numero(plan.kcal)}</strong>Meta</div><div><strong>−</strong></div>
            <div><strong>${K().numero(r.kcal)}</strong>Comida</div><div><strong>+</strong></div>
            <div><strong>${K().numero(r.quemadas)}</strong>Ejercicio</div>
          </div>
        </section>

        <section class="anillos">
          ${K().anillo({ valor: K().numero(r.kcal), unidad: `de ${K().numero(plan.kcal)} kcal`, nombre: "Comida",
                         icono: "comida", color: "--coral", pct: C.porcentaje(r.kcal, plan.kcal) })}
          ${K().anillo({ valor: r.vasosAgua, unidad: `de ${plan.agua.vasos} vasos`, nombre: "Agua",
                         icono: "agua", color: "--cian", pct: C.porcentaje(r.vasosAgua, plan.agua.vasos) })}
          ${K().anillo({ valor: r.km, unidad: `de ${plan.km} km`, nombre: "Actividad",
                         icono: "actividad", color: "--amarillo", pct: C.porcentaje(r.km, plan.km) })}
          ${K().anillo({ valor: r.horasSueno ?? "--", unidad: `de ${plan.sueno.minimo} h`, nombre: "Sueño",
                         icono: "luna", color: "--violeta", pct: C.porcentaje(r.horasSueno || 0, plan.sueno.minimo) })}
        </section>

        <h3 class="titulo-seccion">Registro rápido</h3>
        <section class="acciones">
          ${accion("comida", "Comida", "--coral", "comida")}
          ${accion("agua", "Agua", "--cian", "agua")}
          ${accion("actividad", "Ejercicio", "--amarillo", "ejercicio")}
          ${accion("luna", "Sueño", "--violeta", "sueno")}
        </section>

        <h3 class="titulo-seccion">Consejo del día</h3>
        <section class="tarjeta consejo">
          <div class="burbuja" style="background: var(${plan.objetivo.color})">${I(plan.objetivo.icono)}</div>
          <p>${App.Plan.consejoDelDia(plan)}</p>
        </section>
        <p class="aviso-medico">Pulso Vital da estimaciones educativas. No reemplaza la consulta con un profesional de la salud.</p>
      </main>`;

    K().animarAnillos(raiz);
    raiz.querySelector(".contenido").addEventListener("click", (e) => alHacerClic(e, ctx));
    raiz.querySelector("[data-accion=perfil]").addEventListener("click", () => App.Vistas.Perfil.abrir(ctx));
  }

  function accion(icono, texto, color, id) {
    return `<button class="accion" data-rapida="${id}">
              <span class="burbuja" style="background: var(${color})">${I(icono)}</span>${texto}</button>`;
  }

  function alHacerClic(e, ctx) {
    const boton = e.target.closest("[data-rapida]");
    if (!boton) return;
    const opciones = {
      comida: () => { ctx.navegar("comida"); App.Vistas.Comida.abrirAgregar(ctx); },
      ejercicio: () => { ctx.navegar("actividad"); App.Vistas.Actividad.abrirAgregar(ctx); },
      agua: () => abrirAgua(ctx),
      sueno: () => abrirSueno(ctx),
    };
    opciones[boton.dataset.rapida]();
  }

  // ---------- Hoja: agua ----------
  function abrirAgua(ctx) {
    const meta = ctx.plan.agua.vasos;
    const pintar = (hoja) => {
      const vasos = App.Registro.delDia().vasosAgua;
      hoja.querySelector(".vasos").innerHTML = Array.from({ length: Math.max(meta, vasos) },
        (_, i) => `<span class="vaso ${i < vasos ? "lleno" : ""}"></span>`).join("");
      hoja.querySelector(".numero").textContent = vasos;
    };
    K().abrirHoja(`
      <h2>${I("agua")} Agua de hoy</h2>
      <p class="texto-suave centro">Meta: ${meta} vasos de 250 ml (${ctx.plan.agua.litros} litros)</p>
      <div class="contador">
        <button class="boton-icono" data-agua="-1" aria-label="Quitar vaso">${I("menos")}</button>
        <span class="numero">0</span>
        <button class="boton-icono" data-agua="1" aria-label="Agregar vaso">${I("mas")}</button>
      </div>
      <div class="vasos"></div>
      <button class="boton ancho" data-cerrar>Listo</button>`, (hoja) => {
      pintar(hoja);
      hoja.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.agua) {
          const antes = App.Registro.delDia().vasosAgua;
          const r = App.Registro.cambiarAgua(Number(b.dataset.agua));
          pintar(hoja);
          if (antes < meta && r.vasosAgua >= meta) { K().celebrar(); K().avisar("¡Meta de agua cumplida!", "trofeo"); }
        }
        if (b.hasAttribute("data-cerrar")) { K().cerrarHoja(); ctx.refrescar(); }
      });
    });
  }

  // ---------- Hoja: sueño ----------
  function abrirSueno(ctx) {
    const { minimo, maximo } = ctx.plan.sueno;
    const actual = App.Registro.delDia().horasSueno ?? minimo;
    const mensaje = (h) => h < minimo ? "Dormiste menos de lo recomendado. Intenta acostarte más temprano."
      : h > maximo ? "Dormiste más de lo habitual. Si pasa seguido, consúltalo."
      : "¡Dentro del rango ideal!";
    K().abrirHoja(`
      <h2>${I("luna")} ¿Cuánto dormiste anoche?</h2>
      <div class="contador"><span class="numero">${actual}</span><span class="texto-suave">horas</span></div>
      <input type="range" min="3" max="12" step="0.5" value="${actual}" aria-label="Horas de sueño">
      <p class="texto-suave centro" data-mensaje>${mensaje(actual)}</p>
      <p class="aviso-medico">Recomendado para tu edad: de ${minimo} a ${maximo} horas.</p>
      <button class="boton ancho" style="margin-top:14px" data-guardar>Guardar</button>`, (hoja) => {
      const rango = hoja.querySelector("input");
      rango.addEventListener("input", () => {
        hoja.querySelector(".numero").textContent = rango.value;
        hoja.querySelector("[data-mensaje]").textContent = mensaje(Number(rango.value));
      });
      hoja.querySelector("[data-guardar]").addEventListener("click", () => {
        App.Registro.guardarSueno(Number(rango.value));
        K().cerrarHoja();
        K().avisar("Sueño registrado", "luna");
        ctx.refrescar();
      });
    });
  }

  return Object.freeze({ mostrar });
})();
