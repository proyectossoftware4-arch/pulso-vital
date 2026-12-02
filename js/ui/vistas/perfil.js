/**
 * @file js/ui/vistas/perfil.js
 * @module UI.Vistas.Perfil
 *
 * Hoja del perfil: datos del usuario, editar, cargar ejemplo y borrar todo.
 */
window.App = window.App || {};
App.Vistas = App.Vistas || {};

App.Vistas.Perfil = (function () {
  "use strict";

  const I = (n, c) => App.Iconos.svg(n, c);
  const K = () => App.Componentes;

  /** Repositorio público con el código fuente organizado por módulos. */
  const REPOSITORIO = "https://github.com/proyectossoftware4-arch/pulso-vital";

  function abrir(ctx) {
    const { perfil, plan } = ctx;
    const fila = (texto, valor) =>
      `<li><div class="info"><small>${texto}</small><strong>${valor}</strong></div></li>`;

    K().abrirHoja(`
      <h2>${I("usuario")} ${K().escapar(perfil.nombre)}</h2>
      <ul class="lista">
        ${fila("Edad", `${perfil.edad} años`)}
        ${fila("Estatura y peso", `${perfil.altura} cm · ${perfil.peso} kg`)}
        ${fila("Peso meta", `${perfil.pesoMeta} kg`)}
        ${fila("Objetivo", plan.objetivo.nombre)}
        ${fila("Nivel de actividad", plan.nivel.nombre)}
      </ul>
      <div style="display:grid; gap:10px; margin-top:14px">
        <button class="boton ancho" data-op="editar">Editar mi perfil</button>
        <button class="boton secundario ancho" data-op="ejemplo">Cargar 6 días de ejemplo</button>
        <button class="boton peligro ancho" data-op="borrar">${I("basura")} Borrar todos mis datos</button>
      </div>
      <p class="aviso-medico" style="margin-top:14px">
        <a href="${REPOSITORIO}" target="_blank" rel="noopener" style="color: var(--cian)">Ver el código fuente en GitHub</a></p>`, (hoja) => {
      hoja.addEventListener("click", (e) => {
        const op = e.target.closest("[data-op]")?.dataset.op;
        if (op === "editar") { K().cerrarHoja(); ctx.editarPerfil(); }
        if (op === "ejemplo") {
          App.Registro.cargarEjemplo(perfil.peso);
          K().cerrarHoja(); K().avisar("Datos de ejemplo cargados"); ctx.navegar("progreso");
        }
        if (op === "borrar" && window.confirm("¿Seguro? Se borrará tu perfil y todo tu historial.")) {
          App.Almacen.borrarTodo();
          K().cerrarHoja();
          ctx.reiniciar();
        }
      });
    });
  }

  return Object.freeze({ abrir });
})();
