# Pulso Vital

Aplicación web progresiva (PWA) de salud que rastrea alimentación, actividad
física, agua y sueño, y arma un plan personalizado según el objetivo del usuario.

**Autor:** Ian Alejandro Ramírez Salgar · Técnico en Programación de Software, TECMD
**Actividad:** Unidad 2, actividad 6: Selección del lenguaje de programación óptimo

| Capa | Lenguaje | Responsabilidad |
|---|---|---|
| Lógica | **JavaScript** (ES2020, sin librerías) | Cálculos de salud, plan, registro diario, almacenamiento |
| Interfaz | **HTML5 + CSS3** | Estructura y diseño de lo que ve el usuario |

---

## Funciones

- **Bienvenida en 3 pasos:** datos personales, nivel de actividad y objetivo.
- **6 objetivos:** bajar de peso, ganar músculo, alto rendimiento, más energía, dormir mejor y mantener la salud. Cada uno cambia calorías, proteína, kilómetros, alimentos recomendados y consejos.
- **Inicio:** calorías restantes (meta − comida + ejercicio), 4 anillos de progreso y consejo del día.
- **Comida:** buscador con 36 alimentos colombianos, porciones, macronutrientes por momento del día.
- **Actividad:** 10 ejercicios, calorías calculadas en vivo con valores MET.
- **Agua y sueño:** registro rápido con metas por peso y por edad.
- **Plan:** IMC con escala de colores, metas diarias, fecha estimada para el peso meta, qué comer y qué moderar, y la explicación de cada cálculo.
- **Progreso:** racha, promedios y gráficas de 7 días.
- **Seguridad:** las calorías nunca bajan del mínimo seguro (1.200 mujer / 1.500 hombre); los datos se quedan en el teléfono.

---

## Cómo ejecutarlo en el computador (VS Code)

1. Abre la carpeta `pulso-vital` en Visual Studio Code.
2. Instala la extensión **Live Server**.
3. Clic derecho en `index.html` → **Open with Live Server**.
4. Para verla como celular: en el navegador presiona `F12` y luego `Ctrl + Shift + M`.

Pruebas automáticas (requiere Node.js):

```bash
node --test pruebas/calculos.test.js
```

Regenerar el archivo único para enviar:

```bash
python herramientas/empaquetar.py
```

---

## Cómo llevarla al teléfono del profesor

### Opción A (recomendada): enlace web con GitHub Pages

Es la que funciona igual en Android y iPhone, y permite instalarla como app.

1. Crea una cuenta en github.com y un repositorio público llamado `pulso-vital`.
2. Sube **el contenido** de esta carpeta (botón *Add file → Upload files*).
3. Ve a *Settings → Pages*, en *Branch* elige `main` y `/ (root)`, y guarda.
4. En uno o dos minutos tendrás un enlace como `https://TU-USUARIO.github.io/pulso-vital/`.
5. Envía ese enlace por WhatsApp. Al tocarlo se abre en el navegador.
6. Para instalarla: en Chrome (Android) menú ⋮ → *Agregar a la pantalla principal*;
   en Safari (iPhone) botón compartir → *Agregar a inicio*. Queda con su ícono y funciona sin internet.

### Opción B: archivo único `dist/PulsoVital.html`

Todo el proyecto en un solo archivo de 124 KB que funciona sin internet.

- **Android:** al tocarlo en WhatsApp, elegir *Abrir con → Chrome*.
- **iPhone:** la vista previa de WhatsApp no ejecuta JavaScript. Hay que guardarlo en *Archivos* y abrirlo desde allí, o usar la opción A.

---

## Estructura del proyecto

```
pulso-vital/
├── index.html               Estructura de la interfaz y orden de carga
├── manifest.json            Datos para instalarla como app (PWA)
├── sw.js                    Service worker: funcionamiento sin internet
├── css/
│   ├── tema.css             Colores, fuentes y radios (variables)
│   ├── base.css             Reinicio y marco de teléfono en computador
│   ├── componentes.css      Tarjetas, botones, anillos, hoja inferior
│   └── vistas.css           Estilos de cada pantalla
├── js/
│   ├── datos/               CAPA 1: catálogos
│   │   ├── alimentos.js     36 alimentos con calorías y macros
│   │   ├── ejercicios.js    10 actividades con valor MET
│   │   └── perfiles.js      Niveles de actividad y reglas de cada objetivo
│   ├── logica/              CAPA 2: sin acceso a la pantalla
│   │   ├── calculos.js      Fórmulas puras (IMC, TMB, macros, agua, sueño)
│   │   ├── plan.js          Plan personalizado
│   │   ├── almacen.js       Guardado con localStorage
│   │   └── registro.js      Comidas, ejercicio, agua y sueño del día
│   ├── ui/                  CAPA 3: interfaz
│   │   ├── iconos.js        Íconos SVG
│   │   ├── componentes.js   Anillos, barras, hoja, avisos, confeti
│   │   └── vistas/          Una pantalla por archivo
│   └── app.js               Controlador: arranque y navegación
├── iconos/                  Ícono de la app (SVG y PNG)
├── pruebas/
│   └── calculos.test.js     10 pruebas automáticas de la lógica
├── herramientas/
│   └── empaquetar.py        Genera dist/PulsoVital.html
└── dist/
    └── PulsoVital.html      Versión de un solo archivo
```

Cada capa solo usa las anteriores: `datos → logica → ui → app.js`.

---

## Fuentes de las fórmulas

- Mifflin, M. D., St Jeor, S. T., et al. (1990). A new predictive equation for resting energy expenditure in healthy individuals. *The American Journal of Clinical Nutrition, 51*(2), 241-247.
- Ainsworth, B. E., et al. (2011). 2011 Compendium of Physical Activities. *Medicine & Science in Sports & Exercise, 43*(8), 1575-1581.
- Organización Mundial de la Salud. (2020). *Directrices de la OMS sobre actividad física y hábitos sedentarios*.
- Hirshkowitz, M., et al. (2015). National Sleep Foundation's sleep time duration recommendations. *Sleep Health, 1*(1), 40-43.

> Pulso Vital da estimaciones educativas y no reemplaza la consulta con un profesional de la salud.
