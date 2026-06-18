# ── Etapa 1: build del bundle de producción ───────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app

# Instalar dependencias primero para aprovechar la caché de capas:
# solo se reinstala si cambian package.json / package-lock.json.
COPY package.json package-lock.json ./
RUN npm ci

# Copiar el resto del código y construir (tsc -b && vite build → /app/dist).
COPY . .
RUN npm run build

# ── Etapa 2: runtime — Nginx sirve el SPA y hace de proxy a la API ─────────────
FROM nginx:1.27-alpine

# Config que sirve el SPA con fallback a index.html y proxea /api → servicio api.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Artefactos estáticos generados por Vite.
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
