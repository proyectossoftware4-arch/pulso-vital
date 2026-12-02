/**
 * @file js/app.js
 * @module App (punto de entrada)
 *
 * Controlador principal. Responsabilidades:
 *   1. Al abrir: si no hay perfil, muestra la bienvenida; si lo hay, el inicio.
 *   2. Navegación entre pantallas con la barra inferior (rutas tipo #inicio).
 *   3. Recalcular el plan cuando cambia el perfil.
 *   4. Registrar el service worker para que la app funcione sin internet.
 *
 * Flujo de datos:
 *   Usuario toca algo → la vista llama a App.Registro (lógica)
 *   → App.Almacen guarda → la vista llama ctx.refrescar() → se vuelve a pintar.
 */
window.App = window.App || {};

(function () {
  "use strict";

  const I = (n, c) => App.Iconos.svg(n, c);

  /** Pantallas de la barra inferior: ruta -> {texto, icono, vista} */
  const RUTAS = {
    inicio:    { texto: "Inicio",    icono: "inicio",    vista: () => App.Vistas.Inicio },
    comida:    { texto: "Comida",    icono: "comida",    vista: () => App.Vistas.Comida },
    actividad: { texto: "Actividad", icono: "actividad", vista: () => App.Vistas.Actividad },
    plan:      { texto: "Plan",      icono: "plan",      vista: () => App.Vistas.Plan },
    progreso:  { texto: "Progreso",  icono: "progreso",  vista: () => App.Vistas.Progreso },
  };

  const estado = { perfil: null, plan: null, ruta: "inicio" };
  let pantalla;   // <div id="pantalla">
  let nav;        // <nav class="nav">

  /**
   * Contexto que reciben las vistas: datos actuales y acciones permitidas.
   * Así las vistas no dependen del controlador directamente.
   */
  function contexto() {
    return {
      perfil: estado.perfil,
      plan: estado.plan,
      refrescar: pintar,
      // pushState cambia la dirección (#ruta) sin recargar; el botón "atrás" usa popstate
      navegar: (ruta) => { history.pushState(null, "", `#${ruta}`); irA(ruta); },
      editarPerfil: () => mostrarBienvenida(estado.perfil),
      reiniciar: iniciar,
    };
  }

  /** Guarda el perfil, recalcula el plan y va al inicio. */
  function establecerPerfil(perfil) {
    App.Almacen.guardarPerfil(perfil);
    estado.perfil = perfil;
    estado.plan = App.Plan.generar(perfil);
  }

  function mostrarBienvenida(perfilActual) {
    nav.classList.add("oculto");
    App.Vistas.Bienvenida.mostrar(pantalla, perfilActual, (perfil) => {
      establecerPerfil(perfil);
      App.Componentes.avisar(perfilActual ? "Perfil actualizado" : `¡Bienvenido, ${App.Componentes.escapar(perfil.nombre)}!`);
      if (!perfilActual) App.Componentes.celebrar();
      nav.classList.remove("oculto");
      irA("inicio");
    });
  }

  function irA(ruta) {
    estado.ruta = RUTAS[ruta] ? ruta : "inicio";
    pintar();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /**
   * Pinta la pantalla actual. Cada vez se crea un contenedor NUEVO:
   * así los eventos de la pintura anterior desaparecen con ella y no se duplican.
   */
  function pintar() {
    if (!estado.perfil) return;
    const vista = document.createElement("div");
    pantalla.replaceChildren(vista);
    RUTAS[estado.ruta].vista().mostrar(vista, contexto());
    nav.querySelectorAll("button").forEach((b) => b.classList.toggle("activo", b.dataset.ruta === estado.ruta));
  }

  function construirNav() {
    nav.innerHTML = Object.entries(RUTAS).map(([ruta, r]) =>
      `<button data-ruta="${ruta}" aria-label="${r.texto}">${I(r.icono)}<span>${r.texto}</span></button>`).join("");
    nav.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ruta]");
      if (b) contexto().navegar(b.dataset.ruta);
    });
  }

  /** Punto de arranque (también se usa después de "Borrar mis datos"). */
  function iniciar() {
    const perfil = App.Almacen.obtenerPerfil();
    if (!perfil) { estado.perfil = null; mostrarBienvenida(null); return; }
    try {
      establecerPerfil(perfil);
    } catch (error) {
      // Perfil dañado o de una versión anterior: se vuelve a pedir
      mostrarBienvenida(null);
      return;
    }
    nav.classList.remove("oculto");
    irA(window.location.hash.slice(1) || "inicio");
  }

  /** Permite usar la app sin internet cuando se abre desde una dirección web. */
  function registrarServiceWorker() {
    const esWeb = location.protocol === "https:" || location.hostname === "localhost";
    if ("serviceWorker" in navigator && esWeb) {
      navigator.serviceWorker.register("sw.js").catch(() => { /* sin modo offline, la app sigue igual */ });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("sin-js")?.remove();   // JavaScript sí funciona: se quita el respaldo
    pantalla = document.getElementById("pantalla");
    nav = document.getElementById("nav");
    construirNav();

    // Cerrar la hoja tocando el fondo oscuro
    document.getElementById("velo").addEventListener("click", App.Componentes.cerrarHoja);
    // Botón "atrás" del celular
    window.addEventListener("popstate", () => irA(window.location.hash.slice(1)));

    iniciar();
    registrarServiceWorker();
  });
})();
