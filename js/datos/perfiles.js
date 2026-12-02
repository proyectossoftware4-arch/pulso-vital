/**
 * @file js/datos/perfiles.js
 * @module Datos.Perfiles
 *
 * Opciones de los formularios y reglas de cada OBJETIVO de salud.
 * La lógica (logica/plan.js) lee estas reglas para armar el plan del
 * usuario. Cambiar un número aquí cambia las recomendaciones sin tocar
 * el código.
 */
window.App = window.App || {};

App.Perfiles = Object.freeze({
  /**
   * Nivel de actividad → factor que multiplica la tasa metabólica basal.
   * Factores de Harris-Benedict / Mifflin-St Jeor, de uso estándar.
   */
  niveles: [
    { id: "sedentario", nombre: "Sedentario",  detalle: "Poco o nada de ejercicio",     factor: 1.2 },
    { id: "ligero",     nombre: "Ligero",      detalle: "Ejercicio 1 a 3 días/semana",  factor: 1.375 },
    { id: "moderado",   nombre: "Moderado",    detalle: "Ejercicio 3 a 5 días/semana",  factor: 1.55 },
    { id: "alto",       nombre: "Alto",        detalle: "Ejercicio 6 a 7 días/semana",  factor: 1.725 },
    { id: "atleta",     nombre: "Atleta",      detalle: "Entrena 2 veces al día",       factor: 1.9 },
  ],

  /**
   * Objetivos de salud.
   *   ajusteKcal     -> kcal que se suman (o restan) al gasto diario
   *   proteinaPorKg  -> gramos de proteína por kg de peso corporal
   *   kmDiarios      -> distancia diaria sugerida (caminar o trotar)
   *   color          -> variable CSS del color del objetivo
   *   comer / evitar -> ids de App.Alimentos recomendados y a moderar
   *   consejos       -> textos que se muestran en la pestaña Plan
   */
  objetivos: [
    {
      id: "perder", nombre: "Bajar de peso", icono: "fuego", color: "--coral",
      ajusteKcal: -500, proteinaPorKg: 1.6, kmDiarios: 5,
      comer: ["pollo", "pescado", "huevo", "lentejas", "ensalada", "verduras", "papaya", "avena"],
      evitar: ["gaseosa", "bandeja", "bunuelo", "galletas", "jugo"],
      consejos: [
        "Un déficit de 500 kcal al día equivale a bajar cerca de medio kilo por semana.",
        "Llena la mitad del plato con verduras: llenan y aportan pocas calorías.",
        "Cambia la gaseosa por agua: son unas 150 kcal menos por botella.",
        "Camina después de almorzar: 20 minutos ayudan a controlar el azúcar en sangre.",
      ],
    },
    {
      id: "musculo", nombre: "Ganar músculo", icono: "pesa", color: "--violeta",
      ajusteKcal: 300, proteinaPorKg: 1.8, kmDiarios: 3,
      comer: ["pollo", "carne", "huevo", "atun", "frijoles", "arroz", "avena", "leche", "mani"],
      evitar: ["gaseosa", "galletas"],
      consejos: [
        "Reparte la proteína en 4 comidas: el cuerpo la aprovecha mejor.",
        "Entrena fuerza de 3 a 5 días por semana, con cargas que suban poco a poco.",
        "El músculo crece mientras duermes: apunta a 8 horas.",
        "Come algo con proteína y carbohidrato en la hora siguiente al entrenamiento.",
      ],
    },
    {
      id: "rendimiento", nombre: "Alto rendimiento", icono: "rayo", color: "--amarillo",
      ajusteKcal: 200, proteinaPorKg: 1.6, kmDiarios: 8,
      comer: ["arroz", "avena", "banano", "pollo", "pescado", "papa", "huevo", "yogur"],
      evitar: ["bandeja", "gaseosa", "empanada"],
      consejos: [
        "Los carbohidratos son tu combustible: no los elimines en días de entreno fuerte.",
        "Hidrátate antes, durante y después: pesa tu cuerpo antes y después de entrenar.",
        "Incluye 1 o 2 días de descanso activo por semana para evitar lesiones.",
        "Un banano 30 minutos antes de entrenar da energía rápida.",
      ],
    },
    {
      id: "energia", nombre: "Más energía", icono: "sol", color: "--cian",
      ajusteKcal: 0, proteinaPorKg: 1.2, kmDiarios: 4,
      comer: ["avena", "huevo", "banano", "mani", "frijoles", "yogur", "manzana"],
      evitar: ["gaseosa", "galletas", "bunuelo", "cafe"],
      consejos: [
        "Desayuna con proteína: evita el bajón de media mañana.",
        "Sal al sol 10 minutos al despertar: ajusta tu reloj biológico.",
        "Muévete 5 minutos cada hora si estudias o trabajas sentado.",
        "Limita el café después de las 2 p. m.",
      ],
    },
    {
      id: "dormir", nombre: "Dormir mejor", icono: "luna", color: "--azul",
      ajusteKcal: 0, proteinaPorKg: 1.0, kmDiarios: 3,
      comer: ["banano", "leche", "avena", "pescado", "mani", "yogur"],
      evitar: ["cafe", "chocolate", "gaseosa", "bandeja"],
      consejos: [
        "Acuéstate y levántate a la misma hora, incluso el fin de semana.",
        "Nada de cafeína en las 6 horas antes de dormir.",
        "Deja el celular 30 minutos antes de acostarte.",
        "Haz ejercicio, pero termina al menos 3 horas antes de dormir.",
      ],
    },
    {
      id: "mantener", nombre: "Mantener mi salud", icono: "corazon", color: "--verde",
      ajusteKcal: 0, proteinaPorKg: 1.0, kmDiarios: 4,
      comer: ["verduras", "pescado", "frijoles", "manzana", "papaya", "huevo", "aguacate"],
      evitar: ["gaseosa", "bandeja", "galletas"],
      consejos: [
        "La OMS recomienda de 150 a 300 minutos de actividad moderada por semana.",
        "Come 5 porciones de frutas y verduras al día.",
        "Toma agua aunque no tengas sed.",
        "Hazte un chequeo médico al menos una vez al año.",
      ],
    },
  ],
});
