/**
 * @file js/ui/vistas/bienvenida.js
 * @module UI.Vistas.Bienvenida
 *
 * Asistente de 3 pasos para crear (o editar) el perfil:
 *   1. Datos personales   2. Nivel de actividad   3. Objetivo y peso meta
 *
 * El formulario trabaja sobre un "borrador". Solo al terminar el paso 3
 * se valida todo y se guarda el perfil.
 */
window.App = window.App || {};
App.Vistas = App.Vistas || {};

App.Vistas.Bienvenida = (function () {
  "use strict";

  const I = (n, c) => App.Iconos.svg(n, c);
  const esc = (t) => App.Componentes.escapar(t);

  /** Límites de validación de cada campo numérico. */
  const LIMITES = {
    edad: [10, 100, "La edad debe estar entre 10 y 100 años."],
    altura: [120, 230, "La estatura debe estar entre 120 y 230 cm."],
    peso: [30, 250, "El peso debe estar entre 30 y 250 kg."],
    pesoMeta: [30, 250, "El peso meta debe estar entre 30 y 250 kg."],
  };

  let paso = 1;
  let borrador = {};

  /**
   * Muestra el asistente.
   * @param {HTMLElement} raiz contenedor principal
   * @param {object|null} perfilActual si existe, se edita; si no, se crea uno nuevo
   * @param {(perfil:object) => void} alTerminar recibe el perfil validado
   */
  function mostrar(raiz, perfilActual, alTerminar) {
    paso = 1;
    borrador = perfilActual ? { ...perfilActual }
      : { nombre: "", edad: "", sexo: "mujer", altura: "", peso: "", nivel: "ligero", objetivo: "perder", pesoMeta: "" };
    pintar(raiz, alTerminar);
  }

  function pintar(raiz, alTerminar) {
    const barras = [1, 2, 3].map((n) => `<span class="${n <= paso ? "hecho" : ""}"></span>`).join("");
    raiz.innerHTML = `
      <section class="bienvenida">
        <div class="logo"><div class="marca">${I("corazon", "grande")}</div>
          <div><h1>Pulso Vital</h1><span class="texto-suave">Tu salud, paso a paso</span></div></div>
        <div class="pasos">${barras}</div>
        <div class="paso contenido">${[pasoDatos, pasoActividad, pasoObjetivo][paso - 1]()}</div>
        <div class="botones-paso">
          ${paso > 1 ? `<button class="boton secundario" data-accion="atras">Atrás</button>` : ""}
          <button class="boton" data-accion="siguiente">${paso < 3 ? "Siguiente" : `${I("check")} Crear mi plan`}</button>
        </div>
        <p class="aviso-medico">Tus datos se guardan solo en este dispositivo.</p>
      </section>`;
    conectar(raiz, alTerminar);
  }

  // ---------- Contenido de cada paso ----------
  function pasoDatos() {
    const sexo = (id, texto) =>
      `<button class="opcion ${borrador.sexo === id ? "activa" : ""}" data-sexo="${id}"><strong>${texto}</strong></button>`;
    return `
      <h2>¡Hola! Cuéntanos de ti</h2>
      <p>Con estos datos calculamos tu plan personalizado.</p>
      <div class="campo"><label for="nombre">Nombre</label>
        <input id="nombre" data-campo="nombre" maxlength="30" placeholder="Tu nombre" value="${esc(borrador.nombre)}"></div>
      <div class="campo"><label>Sexo biológico</label>
        <div class="selector-sexo">${sexo("mujer", "Mujer")}${sexo("hombre", "Hombre")}</div></div>
      <div class="dos-columnas">
        <div class="campo"><label for="edad">Edad (años)</label>
          <input id="edad" data-campo="edad" type="number" inputmode="numeric" placeholder="25" value="${borrador.edad}"></div>
        <div class="campo"><label for="altura">Estatura (cm)</label>
          <input id="altura" data-campo="altura" type="number" inputmode="numeric" placeholder="170" value="${borrador.altura}"></div>
      </div>
      <div class="campo"><label for="peso">Peso actual (kg)</label>
        <input id="peso" data-campo="peso" type="number" inputmode="decimal" step="0.1" placeholder="70" value="${borrador.peso}"></div>`;
  }

  function pasoActividad() {
    const opciones = App.Perfiles.niveles.map((n) => `
      <button class="opcion ${borrador.nivel === n.id ? "activa" : ""}" data-nivel="${n.id}" style="grid-column: span 2">
        <strong>${n.nombre}</strong><small>${n.detalle}</small></button>`).join("");
    return `<h2>¿Qué tan activo eres?</h2><p>Piensa en una semana normal.</p>
            <div class="opciones">${opciones}</div>`;
  }

  function pasoObjetivo() {
    const opciones = App.Perfiles.objetivos.map((o) => `
      <button class="opcion ${borrador.objetivo === o.id ? "activa" : ""}" data-objetivo="${o.id}">
        <div class="burbuja" style="background: var(${o.color})">${I(o.icono)}</div>
        <strong>${o.nombre}</strong></button>`).join("");
    return `
      <h2>¿Cuál es tu objetivo?</h2><p>Tu plan de comida, ejercicio y sueño cambia según lo que elijas.</p>
      <div class="opciones">${opciones}</div>
      <div class="campo" style="margin-top:16px"><label for="pesoMeta">Peso meta (kg)</label>
        <input id="pesoMeta" data-campo="pesoMeta" type="number" inputmode="decimal" step="0.1"
               placeholder="Si no tienes uno, escribe tu peso actual" value="${borrador.pesoMeta}"></div>`;
  }

  // ---------- Eventos ----------
  function conectar(raiz, alTerminar) {
    // Los campos de texto actualizan el borrador mientras se escribe
    raiz.querySelectorAll("[data-campo]").forEach((input) =>
      input.addEventListener("input", () => { borrador[input.dataset.campo] = input.value; }));

    // Delegación: un solo escuchador para todos los botones del asistente
    raiz.querySelector(".bienvenida").addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.sexo) borrador.sexo = b.dataset.sexo;
      else if (b.dataset.nivel) borrador.nivel = b.dataset.nivel;
      else if (b.dataset.objetivo) borrador.objetivo = b.dataset.objetivo;
      else if (b.dataset.accion === "atras") paso -= 1;
      else if (b.dataset.accion === "siguiente") {
        const error = validar();
        if (error) { App.Componentes.avisar(error, "info"); return; }
        if (paso === 3) { alTerminar(normalizar()); return; }
        paso += 1;
      }
      pintar(raiz, alTerminar);
    });
  }

  /** Revisa solo los campos del paso actual. Retorna el primer error o "". */
  function validar() {
    if (paso === 1) {
      if (!borrador.nombre.trim()) return "Escribe tu nombre.";
      for (const campo of ["edad", "altura", "peso"]) {
        const [min, max, mensaje] = LIMITES[campo];
        const valor = Number(borrador[campo]);
        if (!(valor >= min && valor <= max)) return mensaje;
      }
    }
    if (paso === 3) {
      if (borrador.pesoMeta === "") borrador.pesoMeta = borrador.peso;   // sin meta: mantener
      const [min, max, mensaje] = LIMITES.pesoMeta;
      const valor = Number(borrador.pesoMeta);
      if (!(valor >= min && valor <= max)) return mensaje;
    }
    return "";
  }

  /** Convierte los textos del formulario en números. */
  function normalizar() {
    return { ...borrador, nombre: borrador.nombre.trim(), edad: Number(borrador.edad),
             altura: Number(borrador.altura), peso: Number(borrador.peso), pesoMeta: Number(borrador.pesoMeta) };
  }

  return Object.freeze({ mostrar });
})();
