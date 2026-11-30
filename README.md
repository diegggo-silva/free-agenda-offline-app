<div align="center">

<img src="public/icono-192.png" alt="Super Agenda" width="110" />

# Super Agenda

**Tu agenda académica para que no pagues a nadie porque yo también soy pobre y me compadezco de tí, una agenda siempre contigo y sin internet.**

[![Abrir la app](https://img.shields.io/badge/Abrir_app-6D5DF6?style=for-the-badge&logo=googlechrome&logoColor=white)](https://diegggo-silva.github.io/free-agenda-offline-app/)

[![Publicar en GitHub Pages](https://github.com/diegggo-silva/free-agenda-offline-app/actions/workflows/pages.yml/badge.svg)](https://github.com/diegggo-silva/free-agenda-offline-app/actions/workflows/pages.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PWA](https://img.shields.io/badge/offline-ready-10B981?logo=pwa&logoColor=white)

</div>

---

## Qué incluye??

- 📅 **Agenda** — clases recurrentes, excepciones, exámenes y tareas. Vista semanal en PC y día enfocado en móvil.
- 📊 **Calificaciones** — promedio ponderado, simulador y escalas `0-100`, `0-10`, `0-20` o letras.
- 📚 **Asignaturas** — profesores, horarios, aulas, colores y nota mínima por materia.
- 🏠 **Tablero** — próximos eventos, carga semanal y asignaturas en riesgo.
- 🔔 **Recordatorios** — avisos de exámenes y clases con notificaciones del navegador.
- 📤 **Exportaciones** — calendario `.ics` y notas en `.csv` listo para Excel/Sheets.
- 🌙 **Temas** — claro, oscuro o sistema, con paleta violeta/cian.
- 💾 **Offline** — abre sin conexión y guarda todo en tu dispositivo.

## 📲 Instalar

Abre [la app publicada](https://diegggo-silva.github.io/free-agenda-offline-app/) y elige:

- **Android / Chrome:** menú → _Instalar aplicación_.
- **iPhone / iPad:** Safari → _Compartir_ → _Añadir a pantalla de inicio_.
- **PC:** icono de instalación en la barra del navegador.

Las actualizaciones llegan solas; si no ves un cambio de inmediato, cierra la app y vuelve a abrirla.

## 🔒 Tus datos, tuyos

Sin cuentas ni servidores. Todo se guarda en IndexedDB en cada dispositivo. Para pasar información de un equipo a otro, exporta e importa el respaldo JSON desde **Configuración**. Borrar los datos del sitio borra también la agenda: haz respaldos periódicos.

## 🧱 Stack

React 19 · TypeScript · Vite · Tailwind v4 · shadcn/ui · Dexie · React Router · Zod · date-fns · Vitest · PWA

## 🚀 Desarrollo

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`.

<details>
<summary>Comandos útiles</summary>

```bash
npm run build        # compilar
npm run preview      # ver la compilación
npm run test         # 55 pruebas
npm run lint         # análisis estático
npm run typecheck    # verificación de tipos
npm run format       # formatear con Prettier
npm run iconos       # regenerar iconos PNG
```

</details>

## 🌐 Publicación

Cada push a `main` compila y despliega automáticamente en GitHub Pages mediante [GitHub Actions](https://github.com/diegggo-silva/free-agenda-offline-app/actions/workflows/pages.yml).

---

Hecho con desamor, ganas de dejar de existir y sin conexión al mundo real· [Super Agenda](https://diegggo-silva.github.io/free-agenda-offline-app/)

Recomienden un buen nombre, no tengo creatividad para eso, jeje.
