# Используем официальный Node.js образ
FROM node:18-alpine

# Устанавливаем pnpm
RUN npm install -g pnpm

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем файлы проекта в контейнер
COPY . .

# Устанавливаем зависимости с помощью pnpm
RUN pnpm install

# Строим проект
RUN pnpm build

# Запускаем приложение
CMD ["pnpm", "start"]