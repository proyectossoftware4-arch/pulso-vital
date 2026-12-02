/**
 * @file js/ui/iconos.js
 * @module UI.Iconos
 *
 * Íconos vectoriales (SVG) dibujados con trazos. Al ser SVG se ven nítidos
 * en cualquier pantalla y toman el color del texto (stroke: currentColor).
 * Varios trazos están basados en el set de código abierto Feather Icons (MIT).
 */
window.App = window.App || {};

App.Iconos = (function () {
  "use strict";

  /** nombre -> contenido interno del <svg> (viewBox 0 0 24 24) */
  const TRAZOS = {
    inicio:    '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    comida:    '<path d="M7 2v20M4 2v6a3 3 0 0 0 6 0V2"/><path d="M18 22V2c-2.5 1.5-4 4.5-4 8h4"/>',
    actividad: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    plan:      '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    progreso:  '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    usuario:   '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    agua:      '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    luna:      '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sol:       '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
    fuego:     '<path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.2-3.8 2-5.2.8 1.4 1.4 2.2 2 2.2 0-3 0-5 1-8z"/>',
    corazon:   '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>',
    rayo:      '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    pesa:      '<path d="M6 6v12M3 9v6M18 6v12M21 9v6M6 12h12"/>',
    caminar:   '<circle cx="13" cy="4" r="2"/><path d="M10 21l2.5-7 3 3V21M12.5 14L12 9l3 2.5 3 .5M12 9l-3 2-1.5 3.5"/>',
    correr:    '<circle cx="15" cy="4" r="2"/><path d="M6 21l4-5 3 2 1-5 3 3h3M14 13l-2-5-4 1-2 3"/>',
    bici:      '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17l3.5-7h6l3.5 7M9 10l3 7M13 6h3"/>',
    balon:     '<circle cx="12" cy="12" r="10"/><polygon points="12 7.5 16 10.3 14.5 15 9.5 15 8 10.3"/>',
    ola:       '<path d="M2 7c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    musica:    '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    hoja:      '<path d="M11 20A7 7 0 0 1 4 13C4 7 10 3 20 3c0 10-4 16-9 17z"/><path d="M4 21c4-6 7-9 11-11"/>',
    mas:       '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    menos:     '<line x1="5" y1="12" x2="19" y2="12"/>',
    cerrar:    '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    check:     '<polyline points="20 6 9 17 4 12"/>',
    basura:    '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    buscar:    '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    trofeo:    '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    info:      '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    bascula:   '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a4 4 0 0 1 8 0M12 9l1.5-2"/>',
    calendario:'<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    no:        '<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>',
  };

  /**
   * Retorna el SVG de un ícono como texto HTML.
   * @param {string} nombre clave de TRAZOS
   * @param {string} [clase] clases extra (ej. "grande")
   */
  function svg(nombre, clase = "") {
    const trazo = TRAZOS[nombre] || TRAZOS.info;
    return `<svg class="icono ${clase}" viewBox="0 0 24 24" aria-hidden="true">${trazo}</svg>`;
  }

  return Object.freeze({ svg });
})();
