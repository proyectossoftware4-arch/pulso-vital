/**
 * @file js/ui/vistas/plan.js
 * @module UI.Vistas.Plan
 *
 * Plan personalizado: IMC, metas diarias, proyección al peso meta,
 * qué comer, qué moderar, consejos y cómo se hicieron los cálculos.
 */
window.App = window.App || {};
App.Vistas = App.Vistas || {};

App.Vistas.Plan = (function () {
  "use strict";

  const I = (n, c) => App.Iconos.svg(n, c);
  const K = () => App.Componentes;

  /** Posición del marcador en la escala de IMC (de 15 a 40 → 0 % a 100 %). */
  function posicionIMC(imc) {
    return Math.min(100, Math.max(0, ((imc - 15) / 25) * 100));
  }

  /** Fecha estimada en texto: "15 de marzo de 2027". */
  function fechaEnDias(dias) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + dias);
    return fecha.toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" });
  }

  function mostrar(raiz, ctx) {
    const { perfil, plan } = ctx;
    const p = plan.proyeccion;
    const colorIMC = { bien: "--verde", alerta: "--amarillo", riesgo: "--coral" }[plan.clasificacion.nivel];

    const meta = (icono, color, valor, texto) =>
      `<div class="meta"><span style="color: var(${color})">${I(icono)}</span><strong>${valor}</strong><small>${texto}</small></div>`;
    const etiquetas = (lista, clase) =>
      lista.map((a) => `<span class="etiqueta-comida ${clase}">${a.nombre}</span>`).join("");

    const proyeccion = !p.posible ? `<p class="texto-suave">${p.mensaje}</p>`
      : p.dias === 0 ? `<p>${p.mensaje}</p>`
      : `<p>De <strong>${perfil.peso} kg</strong> a <strong>${perfil.pesoMeta} kg</strong>
           a un ritmo de <strong>${p.kgPorSemana} kg por semana</strong>.</p>
         <p style="margin-top:8px">${I("calendario")} Fecha estimada: <strong>${fechaEnDias(p.dias)}</strong> (${p.dias} días)</p>`;

    raiz.innerHTML = `
      <header class="encabezado"><div><h1>Mi plan</h1><p>Hecho a tu medida</p></div></header>
      <main class="contenido">
        <section class="tarjeta" style="background: var(${plan.objetivo.color}); border:none; color:#0B0E1E">
          <h2 style="margin:0">${I(plan.objetivo.icono, "grande")} ${plan.objetivo.nombre}</h2>
          <p style="margin-top:6px; font-weight:600">Nivel de actividad: ${plan.nivel.nombre}</p>
        </section>

        <section class="tarjeta">
          <h2>${I("bascula")} Índice de masa corporal</h2>
          <p><strong style="font-size:1.8rem">${plan.imc}</strong>
             <span style="color: var(${colorIMC}); font-weight:800"> · ${plan.clasificacion.etiqueta}</span></p>
          <div class="escala-imc"><span class="marcador" style="left:${posicionIMC(plan.imc)}%"></span></div>
          <div class="escala-etiquetas"><span>15</span><span>18,5</span><span>25</span><span>30</span><span>40</span></div>
        </section>

        <h3 class="titulo-seccion">Tus metas diarias</h3>
        <section class="metas">
          ${meta("fuego", "--coral", `${K().numero(plan.kcal)} kcal`, "Calorías al día")}
          ${meta("pesa", "--violeta", `${plan.macros.proteina} g`, "Proteína al día")}
          ${meta("agua", "--cian", `${plan.agua.litros} L`, `${plan.agua.vasos} vasos de agua`)}
          ${meta("caminar", "--amarillo", `${plan.km} km`, "Caminar o trotar")}
          ${meta("luna", "--azul", `${plan.sueno.minimo} a ${plan.sueno.maximo} h`, "Horas de sueño")}
          ${meta("actividad", "--verde", `${plan.minutosSemana} min`, "Actividad por semana")}
        </section>
        ${plan.kcalLimitadas ? `<p class="aviso-medico">${I("info")} Ajustamos tus calorías al mínimo seguro. Para bajar más rápido, consulta a un profesional.</p>` : ""}

        <h3 class="titulo-seccion">Reparto de tu energía</h3>
        <section class="tarjeta">
          ${K().barra({ etiqueta: "Carbohidratos", detalle: `${plan.macros.carbos} g`, color: "--amarillo",
                        pct: App.Calculos.porcentaje(plan.macros.carbos * 4, plan.kcal) })}
          ${K().barra({ etiqueta: "Proteína", detalle: `${plan.macros.proteina} g`, color: "--coral",
                        pct: App.Calculos.porcentaje(plan.macros.proteina * 4, plan.kcal) })}
          ${K().barra({ etiqueta: "Grasa", detalle: `${plan.macros.grasa} g`, color: "--violeta",
                        pct: App.Calculos.porcentaje(plan.macros.grasa * 9, plan.kcal) })}
        </section>

        <h3 class="titulo-seccion">Camino a tu peso meta</h3>
        <section class="tarjeta">${proyeccion}</section>

        <h3 class="titulo-seccion">Qué comer más</h3>
        <section class="tarjeta"><div class="etiquetas-comida">${etiquetas(plan.comer, "si")}</div></section>
        <h3 class="titulo-seccion">Qué moderar</h3>
        <section class="tarjeta"><div class="etiquetas-comida">${etiquetas(plan.evitar, "no")}</div></section>

        <h3 class="titulo-seccion">Consejos para ti</h3>
        <section class="tarjeta"><ul class="lista consejos">
          ${plan.consejos.map((c) => `<li>${I("check")}<span>${c}</span></li>`).join("")}</ul></section>

        <h3 class="titulo-seccion">¿Cómo lo calculamos?</h3>
        <section class="tarjeta texto-suave" style="font-size:.85rem; line-height:1.5">
          <p>Tasa metabólica basal (Mifflin-St Jeor): <strong>${K().numero(plan.tmb)} kcal</strong></p>
          <p>× factor de actividad ${plan.nivel.factor} = gasto diario <strong>${K().numero(plan.get)} kcal</strong></p>
          <p>Ajuste por objetivo: <strong>${plan.objetivo.ajusteKcal > 0 ? "+" : ""}${plan.objetivo.ajusteKcal} kcal</strong></p>
          <p>Agua: 35 ml por kg de peso. Proteína: ${plan.objetivo.proteinaPorKg} g por kg.</p>
        </section>
        <p class="aviso-medico">Estas recomendaciones son orientativas. Si tienes una condición médica, consulta a tu médico o nutricionista.</p>
      </main>`;
  }

  return Object.freeze({ mostrar });
})();
