# Sanau (Stoman)

## Технический стек

### Frontend
- **React 19** — UI-библиотека
- **Next.js 15** — фреймворк (App Router, SSR)
- **TypeScript 5** — типизация
- **Mantine 8** — UI-компоненты (core, hooks, charts, dates, modals, notifications, carousel, dropzone, spotlight, nprogress)
- **TanStack React Query 5** — работа с серверным состоянием и кэширование
- **Zustand 5** — клиентское состояние
- **Axios** / **ofetch** — HTTP-клиенты
- **Zod** — валидация схем
- **nuqs** — управление URL query-параметрами
- **dayjs** — даты и время
- **Recharts** — графики
- **rc-tree** / **react-arborist** — древовидные структуры
- **react-stomp-hooks** — WebSocket (STOMP)
- **jwt-decode** — работа с JWT
- **cookies-next** — работа с cookies
- **Tabler Icons** — иконки
- **Less** / **Sass** — препроцессоры стилей
- **PostCSS** (postcss-preset-mantine, postcss-simple-vars) — обработка CSS

### Мобильное приложение
- **Capacitor 7** — обёртка для iOS и Android (камера, preferences, status-bar)

### Сборка и инструменты
- **pnpm** — менеджер пакетов
- **ESLint** + **eslint-config-next** + **Prettier** — линтинг и форматирование
- **Vite** — используется в микрофронтах (build-microservices)
- **Docker** — контейнеризация (Node 18 Alpine, pnpm)
- **cross-env** — кроссплатформенные переменные окружения

### Архитектура
- **Feature-Sliced Design** — структура: `app`, `entities`, `features`, `shared`, `widgets`
- **Path alias** — `@/*` → `./src/*`

---

### Заметки по коду
- `activeSelectedMeter` — активный выбранный id прибора учёта
- `isSelectAll` — флаг для запроса по всем выбранным счётчикам или по одному