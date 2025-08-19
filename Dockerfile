# Multi-stage build для фронтенда React + TypeScript
FROM node:20-alpine AS builder
WORKDIR /app
# Устанавливаем системные зависимости для сборки npm пакетов
RUN apk add --no-cache \
    git \
    python3 \
    make \
    g++ \
    libc6-compat
# Копируем файлы зависимостей
COPY package*.json ./
# Устанавливаем зависимости
RUN npm ci --silent --legacy-peer-deps
# Копируем все исходники
COPY . .
# Создаем .env файл для production
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN echo "VITE_API_URL=$VITE_API_URL" > .env.production
RUN echo "VITE_API_URL=/api/v1" > .env.production
>>>>>>> a4e274aa7e20e583ad449b539c2478a7c10307af
# Собираем приложение
RUN npm run build
# Проверяем что собралось
RUN ls -la dist/
# Production stage с Nginx
FROM nginx:1.25-alpine
# Добавляем wget для healthcheck
RUN apk add --no-cache wget
# Удаляем дефолтную конфигурацию nginx
RUN rm /etc/nginx/conf.d/default.conf
# Копируем собранное приложение
COPY --from=builder /app/dist /usr/share/nginx/html
# Копируем конфигурацию nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
# Проверка здоровья
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget -q --spider http://localhost/ || exit 1
