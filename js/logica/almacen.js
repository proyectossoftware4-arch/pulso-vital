/**
 * @file js/logica/almacen.js
 * @module Logica.Almacen
 *
 * Guarda y lee datos en el navegador con localStorage. Los datos quedan
 * en el teléfono del usuario: no se envían a ningún servidor.
 *
 * Claves usadas:
 *   "pulso.perfil"    -> perfil del usuario
 *   "pulso.registros" -> { "AAAA-MM-DD": registroDelDia, ... }
 *
 * Si localStorage no está disponible (navegación privada, archivo abierto
 * en ciertos visores), se usa memoria temporal y la app sigue funcionando.
 */
window.App = window.App || {};

App.Almacen = (function () {
  "use strict";

  const CLAVE_PERFIL = "pulso.perfil";
  const CLAVE_REGISTROS = "pulso.registros";
  const memoria = {};               // respaldo si localStorage falla

  function leer(clave, porDefecto) {
    try {
      const texto = window.localStorage.getItem(clave);
      return texto ? JSON.parse(texto) : porDefecto;
    } catch (error) {
      return clave in memoria ? memoria[clave] : porDefecto;
    }
  }

  function escribir(clave, valor) {
    memoria[clave] = valor;
    try {
      window.localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
      /* Sin localStorage: se conserva en memoria mientras la app esté abierta */
    }
  }

  return Object.freeze({
    /** @returns {object|null} perfil guardado o null si es la primera vez */
    obtenerPerfil: () => leer(CLAVE_PERFIL, null),
    guardarPerfil: (perfil) => escribir(CLAVE_PERFIL, perfil),

    /** @returns {object} todos los registros por fecha */
    obtenerRegistros: () => leer(CLAVE_REGISTROS, {}),
    guardarRegistros: (registros) => escribir(CLAVE_REGISTROS, registros),

    /** Elimina todo (botón "Borrar mis datos" del perfil). */
    borrarTodo() {
      [CLAVE_PERFIL, CLAVE_REGISTROS].forEach((clave) => {
        delete memoria[clave];
        try { window.localStorage.removeItem(clave); } catch (error) { /* nada que borrar */ }
      });
    },
  });
})();
