/**
 * @file js/ui/vistas/comida.js
 * @module UI.Vistas.Comida
 *
 * Diario de alimentación: calorías y macronutrientes del día, comidas
 * agrupadas por momento y formulario para agregar alimentos.
 */
window.App = window.App || {};
App.Vistas = App.Vistas || {};

App.Vistas.Comida = (function () {
  "use strict";

  const I = (n, c) => App.Iconos.svg(n, c);
  const K = () => App.Componentes;

  const MOMENTOS = [
    { id: "desayuno", nombre: "Desayuno" }, { id: "almuerzo", nombre: "Almuerzo" },
    { id: "cena", nombre: "Cena" },         { id: "snack", nombre: "Mecato / snack" },
  ];

  /** Color de cada grupo de alimentos (punto de color en la lista). */
  const COLOR_GRUPO = { proteina: "--coral", cereal: "--amarillo", fruta: "--verde", verdura: "--verde",
                        lacteo: "--cian", grasa: "--violeta", comida: "--naranja", bebida: "--azul", dulce: "--coral" };

  /** Momento sugerido según la hora, para ahorrarle un clic al usuario. */
  function momentoActual() {
    const h = new Date().getHours();
    if (h < 11) return "desayuno";
    if (h < 16) return "almuerzo";
    if (h < 21) return "cena";
    return "snack";
  }

  function mostrar(raiz, ctx) {
    const { plan } = ctx;
    const registro = App.Registro.delDia();
    const r = App.Registro.resumir(registro);
    const pct = (v, m) => App.Calculos.porcentaje(v, m);

    raiz.innerHTML = `
      <header class="encabezado"><div><h1>Comida</h1><p>Lo que comes hoy</p></div>
        <button class="boton-icono" data-agregar aria-label="Agregar comida">${I("mas")}</button></header>
      <main class="contenido">
        <section class="tarjeta">
          ${K().barra({ etiqueta: `${K().numero(r.kcal)} kcal`, detalle: `meta ${K().numero(plan.kcal)}`,
                        pct: pct(r.kcal, plan.kcal), color: r.kcal > plan.kcal ? "--coral" : "--verde" })}
          <div class="macros">
            ${macro("Proteína", r.proteina, plan.macros.proteina, "--coral")}
            ${macro("Carbohidratos", r.carbos, plan.macros.carbos, "--amarillo")}
            ${macro("Grasa", r.grasa, plan.macros.grasa, "--violeta")}
          </div>
        </section>
        <button class="boton ancho" data-agregar>${I("mas")} Agregar comida</button>
        ${MOMENTOS.map((m) => seccionMomento(m, registro.comidas.filter((c) => c.momento === m.id))).join("")}
      </main>`;

    raiz.addEventListener("click", function manejar(e) {
      if (e.target.closest("[data-agregar]")) abrirAgregar(ctx);
      const borrar = e.target.closest("[data-borrar]");
      if (borrar) {
        App.Registro.eliminar("comidas", borrar.dataset.borrar);
        K().avisar("Comida eliminada", "basura");
        ctx.refrescar();
      }
    });
  }

  function macro(nombre, valor, meta, color) {
    return `<div class="macro"><strong>${valor} g</strong><small>${nombre} / ${meta} g</small>
              <div class="barra"><span style="width:${App.Calculos.porcentaje(valor, meta)}%; background: var(${color})"></span></div></div>`;
  }

  function seccionMomento(momento, comidas) {
    const total = comidas.reduce((s, c) => s + c.kcal, 0);
    const filas = comidas.map((c) => `
      <li><span class="punto-grupo" style="background: var(${COLOR_GRUPO[grupoDe(c.alimentoId)] || "--cian"})"></span>
        <div class="info"><strong>${c.nombre}</strong><small>${K().numero(c.porciones)} porción(es)</small></div>
        <span class="cifra">${c.kcal} kcal</span>
        <button class="boton-icono" data-borrar="${c.id}" aria-label="Eliminar ${c.nombre}">${I("basura")}</button></li>`).join("");
    return `
      <h3 class="titulo-seccion">${momento.nombre} · ${K().numero(total)} kcal</h3>
      <section class="tarjeta"><ul class="lista">${filas || `<li class="vacio">Sin registros todavía</li>`}</ul></section>`;
  }

  function grupoDe(id) {
    const alimento = App.Alimentos.find((a) => a.id === id);
    return alimento ? alimento.grupo : "";
  }

  // ---------------------------------------------------------------------------
  // Hoja: agregar comida (buscar -> elegir -> porciones -> guardar)
  // ---------------------------------------------------------------------------
  function abrirAgregar(ctx) {
    const estado = { momento: momentoActual(), alimento: null, porciones: 1, texto: "" };

    K().abrirHoja(`
      <h2>${I("comida")} Agregar comida</h2>
      <div class="chips" data-momentos>
        ${MOMENTOS.map((m) => `<button class="chip" data-momento="${m.id}">${m.nombre}</button>`).join("")}
      </div>
      <div class="campo buscador" style="margin-top:12px">${I("buscar")}
        <input type="search" placeholder="Busca: arepa, pollo, banano..." aria-label="Buscar alimento"></div>
      <div class="alimentos-resultado"></div>
      <div data-porciones class="oculto">
        <div class="contador">
          <button class="boton-icono" data-porcion="-0.5" aria-label="Menos">${I("menos")}</button>
          <span class="numero">1</span>
          <button class="boton-icono" data-porcion="0.5" aria-label="Más">${I("mas")}</button>
        </div>
        <p class="centro texto-suave" data-detalle></p>
      </div>
      <button class="boton ancho" data-guardar disabled style="margin-top:12px">Agregar</button>`, (hoja) => {

      const pintar = () => {
        hoja.querySelectorAll("[data-momento]").forEach((b) =>
          b.classList.toggle("activo", b.dataset.momento === estado.momento));

        const texto = estado.texto.toLowerCase();
        const lista = App.Alimentos.filter((a) => a.nombre.toLowerCase().includes(texto));
        hoja.querySelector(".alimentos-resultado").innerHTML = lista.map((a) => `
          <button class="alimento-opcion ${estado.alimento?.id === a.id ? "activa" : ""}" data-alimento="${a.id}">
            <span><strong>${a.nombre}</strong><br><small class="texto-suave">${a.porcion}</small></span>
            <span class="cifra">${a.kcal} kcal</span></button>`).join("")
          || `<p class="vacio">No encontramos ese alimento</p>`;

        const a = estado.alimento;
        hoja.querySelector("[data-porciones]").classList.toggle("oculto", !a);
        hoja.querySelector("[data-guardar]").disabled = !a;
        if (a) {
          hoja.querySelector(".numero").textContent = K().numero(estado.porciones);
          hoja.querySelector("[data-detalle]").innerHTML =
            `${K().numero(estado.porciones)} × ${a.porcion} = <strong>${Math.round(a.kcal * estado.porciones)} kcal</strong>`;
        }
      };

      hoja.querySelector("input").addEventListener("input", (e) => { estado.texto = e.target.value; pintar(); });
      hoja.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.momento) estado.momento = b.dataset.momento;
        if (b.dataset.alimento) { estado.alimento = App.Alimentos.find((x) => x.id === b.dataset.alimento); estado.porciones = 1; }
        if (b.dataset.porcion) estado.porciones = Math.min(10, Math.max(0.5, estado.porciones + Number(b.dataset.porcion)));
        if (b.hasAttribute("data-guardar") && estado.alimento) {
          App.Registro.agregarComida(estado.alimento, estado.porciones, estado.momento);
          K().cerrarHoja();
          K().avisar(`${estado.alimento.nombre} agregado`);
          ctx.refrescar();
          return;
        }
        pintar();
      });
      pintar();
    });
  }

  return Object.freeze({ mostrar, abrirAgregar });
})();
