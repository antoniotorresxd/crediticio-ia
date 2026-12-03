# Etapa 1: compilar la aplicación React con Vite
# Imagen basada en glibc: los binarios nativos de Vite/Tailwind del lockfile son para glibc
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Etapa 2: servir el build estático con nginx
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
