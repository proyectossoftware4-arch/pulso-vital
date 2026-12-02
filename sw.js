/**
 * @file sw.js
 * Service worker: guarda los archivos de la app en el teléfono para que
 * abra rápido y funcione sin internet (estrategia "primero caché").
 * Si cambias archivos, sube el número de VERSION para que se actualicen.
 */
const VERSION = "pulso-vital-v1";
const ARCHIVOS = [
  "./", "./index.html", "./manifest.json", "./iconos/icono-192.png", "./iconos/icono-512.png",
  "./css/tema.css", "./css/base.css", "./css/componentes.css", "./css/vistas.css",
  "./js/datos/alimentos.js", "./js/datos/ejercicios.js", "./js/datos/perfiles.js",
  "./js/logica/calculos.js", "./js/logica/plan.js", "./js/logica/almacen.js", "./js/logica/registro.js",
  "./js/ui/iconos.js", "./js/ui/componentes.js",
  "./js/ui/vistas/bienvenida.js", "./js/ui/vistas/inicio.js", "./js/ui/vistas/comida.js",
  "./js/ui/vistas/actividad.js", "./js/ui/vistas/plan.js", "./js/ui/vistas/progreso.js",
  "./js/ui/vistas/perfil.js", "./js/app.js",
];

// Instalación: descarga y guarda todos los archivos
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(ARCHIVOS)));
  self.skipWaiting();
});

// Activación: borra cachés de versiones anteriores
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((claves) =>
    Promise.all(claves.filter((c) => c !== VERSION).map((c) => caches.delete(c)))));
  self.clients.claim();
});

// Peticiones: responde desde la caché y, si no está, la pide a internet
self.addEventListener("fetch", (e) => {
  e.respondWith(caches.match(e.request).then((guardado) => guardado || fetch(e.request)));
});
