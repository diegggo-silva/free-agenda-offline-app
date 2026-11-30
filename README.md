# Super Agenda

Agenda académica **offline-first** para escritorio y celular. Permite gestionar
asignaturas, profesores, horarios, eventos y calificaciones con cálculo de
promedio ponderado, guardando todo localmente en el dispositivo.

## Stack

- **Vite + React + TypeScript**
- **Tailwind CSS v4 + shadcn/ui** (iconos con `lucide-react`)
- **React Router** para navegación
- **Dexie.js** (IndexedDB) para persistencia local
- **Zod + React Hook Form** para validación
- **date-fns** para fechas
- **next-themes** para tema claro, oscuro o del sistema
- **PWA** con `vite-plugin-pwa` (instalable y con app shell offline)
- **Vitest + Testing Library** para pruebas
- **oxlint + Prettier** para calidad y formato

## Scripts

```bash
npm run dev          # servidor de desarrollo
npm run build        # compilación de producción
npm run preview      # previsualizar la compilación
npm run lint         # análisis estático
npm run format       # formatear con Prettier
npm run format:check # verificar formato
npm run typecheck    # verificar tipos
npm run test         # ejecutar pruebas
npm run test:watch   # pruebas en modo vigilancia
npm run iconos       # regenerar los iconos PNG de la PWA
```

## Estructura

```text
src/
  aplicacion/        # App, proveedores y rutas
  componentes/
    diseno/          # componentes de layout y diseño propios
  components/ui/     # componentes generados por shadcn/ui (excepción de idioma)
  lib/               # utilidades generadas por shadcn/ui (excepción de idioma)
  navegacion/        # configuración de la navegación
  paginas/           # páginas de la aplicación
  modulos/           # lógica por dominio (se irá agregando)
  baseDatos/         # configuración de Dexie/IndexedDB (se irá agregando)
  servicios/         # acceso a datos y respaldos (se irá agregando)
  tipos/             # tipos compartidos (se irá agregando)
  utilidades/        # funciones puras y helpers (se irá agregando)
  ganchos/           # hooks reutilizables (se irá agregando)
```

### Convención de nombres

- Código propio, carpetas, archivos, tablas y campos **en español**.
- Se mantienen en inglés únicamente las rutas y nombres que las herramientas
  exigen (`package.json`, `vite.config.ts`, `tsconfig.json`, `components.json`,
  `src/components/ui`, `src/lib`).
- Entidades de la base de datos: `periodos`, `profesores`, `asignaturas`,
  `horarios`, `excepcionesHorario`, `eventos`, `calificaciones`,
  `configuracion`.

## Fases

- [x] **Fase 0** — Fundación: proyecto, Tailwind, shadcn/ui, PWA, pruebas y shell.
- [x] **Fase 1** — Datos y respaldo: Dexie, entidades y exportar/importar JSON.
- [x] **Fase 2** — Periodos, profesores y asignaturas.
- [x] **Fase 3** — Agenda: horario recurrente, excepciones y eventos.
- [x] **Fase 4** — Calificaciones: promedio ponderado y simulador.
- [x] **Fase 5** — Tablero con datos reales.
- [x] **Fase 6** — Complementos: recordatorios, exportaciones y seguridad.

## Recordatorios y notificaciones

La campana del encabezado muestra exámenes y entregas próximas (según los
días de aviso configurados) y las clases que quedan hoy. Si activas las
notificaciones en **Configuración → Preferencias**, la app pide permiso al
navegador y muestra cada recordatorio una sola vez (las clases, una vez al día).

En web pura las notificaciones solo se muestran con la aplicación abierta o
instalada; no están garantizadas con la app cerrada.

## Instalación como app

La versión publicada está en:

```
https://diegggo-silva.github.io/free-agenda-offline-app/
```

- **Android / Chrome / Edge**: cuando el navegador lo permite, aparece un aviso
  para instalar la app; también se puede usar _Instalar aplicación_ desde el
  menú del navegador. El aviso se puede descartar y no vuelve a mostrarse.
- **iPhone / iPad**: abre la app en Safari, toca **Compartir** y elige
  **Añadir a pantalla de inicio**. iOS no muestra un aviso automático.
- **Offline**: si el dispositivo pierde la conexión, aparece una franja
  _Sin conexión_ mientras los datos locales siguen disponibles.
- Los iconos PNG (normal y _maskable_) se generan desde
  `scripts/generarIconos.mjs` con `npm run iconos`.

## Publicación en GitHub Pages

Cada push a `main` compila la app y la publica automáticamente con el flujo
`.github/workflows/pages.yml`. El flujo intenta activar GitHub Pages solo; si el
repositorio lo requiere, actívalo una vez:

1. En GitHub, abre **Settings → Pages**.
2. En _Build and deployment_, elige **Source: GitHub Actions**.
3. Haz push a `main` o ejecuta el flujo manualmente desde **Actions**.

El flujo compila con `VITE_BASE_PATH=/free-agenda-offline-app/` para que los
archivos, el manifest y el service worker funcionen dentro de la subcarpeta del
repositorio, y copia `index.html` a `404.html` para que las rutas directas
sigan abriendo la app.

En local no hace falta esa variable: `npm run dev` usa la raíz
(`http://localhost:5173`) y `npm run preview` sirve la compilación local sin
subcarpeta.

Los datos no se suben a GitHub: cada dispositivo guarda su información en
IndexedDB. Para pasar datos de un equipo a otro, usa el respaldo JSON de
**Configuración**.

## Exportaciones

- **Calendario (.ics)**: exporta clases, excepciones, exámenes y entregas del
  periodo activo para Google Calendar, Apple Calendar u Outlook.
- **Calificaciones (.csv)**: exporta evaluaciones, notas, pesos y aportes para
  Excel o Google Sheets (separador `;`, decimal con coma y BOM UTF-8).

## Seguridad y respaldo

- Todos los datos viven en IndexedDB, en este dispositivo. No hay cuentas ni
  servidores.
- Exporta un respaldo JSON con frecuencia; en Configuración se muestra la fecha
  del último respaldo y se avisa si nunca se ha exportado.
- La zona de peligro permite borrar todos los datos tras escribir una palabra
  de confirmación.
- Al importar un respaldo se reemplazan todos los datos actuales.

## Notas

- Los datos viven en el navegador (IndexedDB). Exporta un respaldo con
  frecuencia: borrar la caché del navegador elimina los datos.
- Las notificaciones con la aplicación cerrada no están garantizadas en web
  pura; los avisos funcionan con la app abierta o instalada.
