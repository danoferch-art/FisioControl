# 1) Compilar React
FROM node:24-slim AS front
WORKDIR /front
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
ARG VITE_TURNSTILE_SITE_KEY
ENV VITE_TURNSTILE_SITE_KEY=$VITE_TURNSTILE_SITE_KEY
RUN npm run build

# 2) Compilar NestJS
FROM node:24-slim AS back
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci
COPY backend/ .
RUN npm run build && npm prune --omit=dev

# 3) Imagen final: NestJS sirve la API y React
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=back /app/package.json ./
COPY --from=back /app/node_modules ./node_modules
COPY --from=back /app/dist ./dist
COPY --from=front /front/dist ./public
EXPOSE 3001
# Con rootDir "." el build suele quedar en dist/src
CMD ["node", "dist/main.js"]
