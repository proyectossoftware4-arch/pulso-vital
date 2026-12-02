/**
 * @file js/datos/alimentos.js
 * @module Datos.Alimentos
 *
 * Catálogo de alimentos comunes en Colombia con sus valores nutricionales
 * POR PORCIÓN. Los valores son aproximados (tablas de composición de
 * alimentos de referencia) y sirven para estimar, no para diagnosticar.
 *
 * Estructura de cada alimento:
 *   id        {string} identificador único
 *   nombre    {string} nombre que ve el usuario
 *   porcion   {string} descripción de la porción
 *   kcal      {number} kilocalorías por porción
 *   proteina  {number} gramos de proteína
 *   carbos    {number} gramos de carbohidratos
 *   grasa     {number} gramos de grasa
 *   grupo     {string} proteina | cereal | fruta | verdura | lacteo | grasa | comida | bebida | dulce
 */
window.App = window.App || {};

App.Alimentos = Object.freeze([
  // --- Proteínas ---
  { id: "huevo",     nombre: "Huevo",                 porcion: "1 unidad",      kcal: 78,  proteina: 6,  carbos: 1,  grasa: 5,  grupo: "proteina" },
  { id: "pollo",     nombre: "Pechuga de pollo",      porcion: "150 g",         kcal: 248, proteina: 46, carbos: 0,  grasa: 5,  grupo: "proteina" },
  { id: "carne",     nombre: "Carne de res",          porcion: "150 g",         kcal: 375, proteina: 39, carbos: 0,  grasa: 24, grupo: "proteina" },
  { id: "pescado",   nombre: "Pescado (tilapia)",     porcion: "150 g",         kcal: 192, proteina: 39, carbos: 0,  grasa: 4,  grupo: "proteina" },
  { id: "atun",      nombre: "Atún en agua",          porcion: "1 lata (120 g)",kcal: 130, proteina: 28, carbos: 0,  grasa: 1,  grupo: "proteina" },
  { id: "frijoles",  nombre: "Fríjoles",              porcion: "1 taza",        kcal: 225, proteina: 15, carbos: 40, grasa: 1,  grupo: "proteina" },
  { id: "lentejas",  nombre: "Lentejas",              porcion: "1 taza",        kcal: 230, proteina: 18, carbos: 40, grasa: 1,  grupo: "proteina" },

  // --- Cereales y tubérculos ---
  { id: "arepa",     nombre: "Arepa de maíz",         porcion: "1 unidad",      kcal: 180, proteina: 4,  carbos: 30, grasa: 5,  grupo: "cereal" },
  { id: "arroz",     nombre: "Arroz blanco",          porcion: "1 taza",        kcal: 205, proteina: 4,  carbos: 45, grasa: 0,  grupo: "cereal" },
  { id: "pan",       nombre: "Pan tajado",            porcion: "1 tajada",      kcal: 80,  proteina: 3,  carbos: 14, grasa: 1,  grupo: "cereal" },
  { id: "avena",     nombre: "Avena en hojuelas",     porcion: "1/2 taza seca", kcal: 150, proteina: 5,  carbos: 27, grasa: 3,  grupo: "cereal" },
  { id: "papa",      nombre: "Papa cocida",           porcion: "1 mediana",     kcal: 160, proteina: 4,  carbos: 37, grasa: 0,  grupo: "cereal" },
  { id: "platano",   nombre: "Plátano maduro cocido", porcion: "1 unidad",      kcal: 220, proteina: 2,  carbos: 57, grasa: 0,  grupo: "cereal" },
  { id: "patacon",   nombre: "Patacones",             porcion: "2 unidades",    kcal: 230, proteina: 1,  carbos: 30, grasa: 12, grupo: "cereal" },
  { id: "yuca",      nombre: "Yuca cocida",           porcion: "1 taza",        kcal: 330, proteina: 3,  carbos: 78, grasa: 1,  grupo: "cereal" },

  // --- Frutas y verduras ---
  { id: "banano",    nombre: "Banano",                porcion: "1 unidad",      kcal: 105, proteina: 1,  carbos: 27, grasa: 0,  grupo: "fruta" },
  { id: "manzana",   nombre: "Manzana",               porcion: "1 unidad",      kcal: 95,  proteina: 0,  carbos: 25, grasa: 0,  grupo: "fruta" },
  { id: "mango",     nombre: "Mango",                 porcion: "1 taza",        kcal: 100, proteina: 1,  carbos: 25, grasa: 1,  grupo: "fruta" },
  { id: "papaya",    nombre: "Papaya",                porcion: "1 taza",        kcal: 60,  proteina: 1,  carbos: 15, grasa: 0,  grupo: "fruta" },
  { id: "ensalada",  nombre: "Ensalada verde",        porcion: "1 taza",        kcal: 20,  proteina: 1,  carbos: 4,  grasa: 0,  grupo: "verdura" },
  { id: "verduras",  nombre: "Verduras al vapor",     porcion: "1 taza",        kcal: 55,  proteina: 3,  carbos: 11, grasa: 0,  grupo: "verdura" },

  // --- Lácteos ---
  { id: "leche",     nombre: "Leche entera",          porcion: "1 vaso",        kcal: 150, proteina: 8,  carbos: 12, grasa: 8,  grupo: "lacteo" },
  { id: "yogur",     nombre: "Yogur natural",         porcion: "1 vaso",        kcal: 150, proteina: 9,  carbos: 17, grasa: 5,  grupo: "lacteo" },
  { id: "queso",     nombre: "Queso campesino",       porcion: "1 tajada (30 g)",kcal: 90, proteina: 6,  carbos: 1,  grasa: 7,  grupo: "lacteo" },

  // --- Grasas saludables ---
  { id: "aguacate",  nombre: "Aguacate",              porcion: "1/2 unidad",    kcal: 160, proteina: 2,  carbos: 9,  grasa: 15, grupo: "grasa" },
  { id: "mani",      nombre: "Maní / almendras",      porcion: "1 puñado (30 g)",kcal: 170,proteina: 7,  carbos: 6,  grasa: 14, grupo: "grasa" },

  // --- Comidas típicas ---
  { id: "sancocho",  nombre: "Sancocho",              porcion: "1 plato",       kcal: 400, proteina: 25, carbos: 45, grasa: 12, grupo: "comida" },
  { id: "bandeja",   nombre: "Bandeja paisa",         porcion: "1 plato",       kcal: 1100,proteina: 50, carbos: 100,grasa: 55, grupo: "comida" },
  { id: "empanada",  nombre: "Empanada",              porcion: "1 unidad",      kcal: 250, proteina: 6,  carbos: 25, grasa: 14, grupo: "comida" },
  { id: "almojabana",nombre: "Almojábana",            porcion: "1 unidad",      kcal: 200, proteina: 7,  carbos: 22, grasa: 9,  grupo: "comida" },
  { id: "bunuelo",   nombre: "Buñuelo",               porcion: "1 unidad",      kcal: 180, proteina: 5,  carbos: 15, grasa: 11, grupo: "comida" },

  // --- Bebidas y dulces ---
  { id: "cafe",      nombre: "Café con azúcar",       porcion: "1 pocillo",     kcal: 40,  proteina: 0,  carbos: 10, grasa: 0,  grupo: "bebida" },
  { id: "chocolate", nombre: "Chocolate en leche",    porcion: "1 taza",        kcal: 190, proteina: 8,  carbos: 25, grasa: 7,  grupo: "bebida" },
  { id: "jugo",      nombre: "Jugo natural con azúcar",porcion: "1 vaso",       kcal: 140, proteina: 1,  carbos: 34, grasa: 0,  grupo: "bebida" },
  { id: "gaseosa",   nombre: "Gaseosa",               porcion: "350 ml",        kcal: 150, proteina: 0,  carbos: 39, grasa: 0,  grupo: "bebida" },
  { id: "galletas",  nombre: "Galletas dulces",       porcion: "1 paquete",     kcal: 140, proteina: 2,  carbos: 20, grasa: 6,  grupo: "dulce" },
]);
