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
- [ ] **Fase 1** — Datos y respaldo: Dexie, entidades y exportar/importar JSON.
- [ ] **Fase 2** — Periodos, profesores y asignaturas.
- [ ] **Fase 3** — Agenda: horario recurrente, excepciones y eventos.
- [ ] **Fase 4** — Calificaciones: promedio ponderado y simulador.
- [ ] **Fase 5** — Tablero con datos reales.
- [ ] **Fase 6** — Complementos: recordatorios, exportaciones y seguridad.

## Notas

- Los datos viven en el navegador (IndexedDB). Exporta un respaldo con
  frecuencia: borrar la caché del navegador elimina los datos.
- Las notificaciones con la aplicación cerrada no están garantizadas en web
  pura; se abordarán en una fase posterior.
