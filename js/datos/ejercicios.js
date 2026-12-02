/**
 * @file js/datos/ejercicios.js
 * @module Datos.Ejercicios
 *
 * Actividades físicas con su valor MET (equivalente metabólico).
 * 1 MET = energía que gasta el cuerpo en reposo.
 * Fuente de los valores: Compendium of Physical Activities (Ainsworth et al.).
 *
 * Fórmula usada en logica/calculos.js:
 *   kcal quemadas = MET × peso (kg) × horas
 *
 * conDistancia: true si tiene sentido registrar kilómetros.
 */
window.App = window.App || {};

App.Ejercicios = Object.freeze([
  { id: "caminar",  nombre: "Caminar",          met: 3.5,  conDistancia: true,  icono: "caminar" },
  { id: "trotar",   nombre: "Trotar",           met: 7.0,  conDistancia: true,  icono: "correr" },
  { id: "correr",   nombre: "Correr",           met: 9.8,  conDistancia: true,  icono: "correr" },
  { id: "bici",     nombre: "Bicicleta",        met: 7.5,  conDistancia: true,  icono: "bici" },
  { id: "pesas",    nombre: "Gimnasio / pesas", met: 5.0,  conDistancia: false, icono: "pesa" },
  { id: "futbol",   nombre: "Fútbol",           met: 7.0,  conDistancia: false, icono: "balon" },
  { id: "natacion", nombre: "Natación",         met: 6.0,  conDistancia: false, icono: "ola" },
  { id: "baile",    nombre: "Baile",            met: 5.0,  conDistancia: false, icono: "musica" },
  { id: "hiit",     nombre: "Entrenamiento HIIT",met: 8.0, conDistancia: false, icono: "rayo" },
  { id: "yoga",     nombre: "Yoga / estiramiento",met: 2.5,conDistancia: false, icono: "hoja" },
]);
