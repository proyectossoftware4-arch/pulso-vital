/**
 * @file js/ui/componentes.js
 * @module UI.Componentes
 *
 * Funciones que generan piezas de interfaz reutilizables y efectos:
 *   anillo()      -> indicador circular de progreso (SVG)
 *   barra()       -> barra horizontal de progreso
 *   abrirHoja()   -> panel que sube desde abajo con un formulario
 *   avisar()      -> mensaje flotante temporal
 *   celebrar()    -> lluvia de confeti al cumplir una meta
 *   escapar()     -> protege el texto que escribe el usuario (seguridad XSS)
 */
window.App = window.App || {};

App.Componentes = (function () {
  "use strict";

  const I = (n, c) => App.Iconos.svg(n, c);

  /**
   * Convierte caracteres especiales para que un texto del usuario
   * (ej. su nombre) nunca se interprete como HTML.
   */
  function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /** Formatea números con separador de miles colombiano: 2500 -> "2.500" */
  function numero(valor) {
    return Number(valor).toLocaleString("es-CO", { maximumFractionDigits: 1 });
  }

  /**
   * Anillo de progreso.
   * Usa un círculo SVG: stroke-dasharray es el perímetro y stroke-dashoffset
   * la parte que queda sin pintar.
   * @param {{valor:string, unidad:string, nombre:string, icono:string, color:string, pct:number}} op
   */
  function anillo({ valor, unidad, nombre, icono, color, pct }) {
    const radio = 44;
    const perimetro = 2 * Math.PI * radio;
    const offset = perimetro * (1 - pct / 100);
    return `
      <div class="anillo">
        <svg viewBox="0 0 104 104">
          <circle class="pista" cx="52" cy="52" r="${radio}" fill="none" stroke-width="10"/>
          <circle class="progreso" cx="52" cy="52" r="${radio}" fill="none" stroke-width="10"
                  stroke="var(${color})" stroke-linecap="round"
                  stroke-dasharray="${perimetro}" stroke-dashoffset="${perimetro}"
                  data-offset="${offset}"/>
        </svg>
        <div class="centro-anillo"><span class="valor">${valor}</span><span class="unidad">${unidad}</span></div>
        <div class="nombre" style="color: var(${color})">${I(icono)} ${nombre}</div>
      </div>`;
  }

  /**
   * Dispara la animación de los anillos recién pintados:
   * empiezan vacíos y en el siguiente cuadro se llenan hasta su valor.
   */
  function animarAnillos(contenedor) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      contenedor.querySelectorAll(".progreso[data-offset]").forEach((c) => {
        c.style.strokeDashoffset = c.dataset.offset;
      });
    }));
  }

  /**
   * Barra horizontal con etiqueta.
   * @param {{etiqueta:string, detalle:string, pct:number, color:string}} op
   */
  function barra({ etiqueta, detalle, pct, color }) {
    return `
      <div class="fila-barra">
        <div class="etiquetas"><strong>${etiqueta}</strong><span class="texto-suave">${detalle}</span></div>
        <div class="barra"><span style="width:${pct}%; background: var(${color})"></span></div>
      </div>`;
  }

  // ---------------------------------------------------------------------------
  // Hoja deslizante
  // ---------------------------------------------------------------------------
  /**
   * Abre la hoja inferior con un contenido.
   * @param {string} html contenido
   * @param {(hoja:HTMLElement) => void} [alMontar] para conectar los eventos del formulario
   */
  function abrirHoja(html, alMontar) {
    const hoja = document.getElementById("hoja");
    // Contenedor NUEVO en cada apertura: los eventos de la hoja anterior
    // se van con su contenedor y no se acumulan.
    const contenido = document.createElement("div");
    contenido.innerHTML = `<div class="agarre"></div>${html}`;
    hoja.replaceChildren(contenido);
    hoja.scrollTop = 0;
    document.getElementById("velo").classList.add("visible");
    hoja.classList.add("visible");
    if (alMontar) alMontar(contenido);
  }

  function cerrarHoja() {
    document.getElementById("velo").classList.remove("visible");
    document.getElementById("hoja").classList.remove("visible");
  }

  // ---------------------------------------------------------------------------
  // Avisos y celebración
  // ---------------------------------------------------------------------------
  let temporizadorAviso = null;

  /** Muestra un mensaje arriba durante 2,4 segundos. */
  function avisar(mensaje, icono = "check") {
    const aviso = document.getElementById("aviso");
    aviso.innerHTML = `${I(icono)} <span>${mensaje}</span>`;
    aviso.classList.add("visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => aviso.classList.remove("visible"), 2400);
  }

  /** Confeti de colores; cada papel se elimina al terminar su animación. */
  function celebrar() {
    const colores = ["--coral", "--violeta", "--amarillo", "--cian", "--verde"];
    for (let i = 0; i < 60; i += 1) {
      const papel = document.createElement("span");
      papel.className = "confeti";
      papel.style.left = `${Math.random() * 100}vw`;
      papel.style.background = `var(${colores[i % colores.length]})`;
      papel.style.animationDelay = `${Math.random() * 0.4}s`;
      papel.addEventListener("animationend", () => papel.remove());
      document.body.appendChild(papel);
    }
    if (navigator.vibrate) navigator.vibrate([40, 30, 40]);   // vibración corta en celulares
  }

  return Object.freeze({ escapar, numero, anillo, animarAnillos, barra,
                         abrirHoja, cerrarHoja, avisar, celebrar });
})();
