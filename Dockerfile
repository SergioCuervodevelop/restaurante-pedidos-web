# Etapa 1: compilar la aplicación Angular
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx ng build --configuration production

# Etapa 2: servir los archivos estáticos con Nginx
FROM nginx:1.27-alpine

# La imagen de Nginx reemplaza ${API_URL} en las plantillas al arrancar
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/restaurante-pedidos-web/browser /usr/share/nginx/html

ENV API_URL=http://api:8080
EXPOSE 80
