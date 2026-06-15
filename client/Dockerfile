# ---- Build stage ----
FROM node:22 AS build
WORKDIR /app
COPY client/package*.json ./
RUN npm install --legacy-peer-deps
COPY client/ .
RUN npm run build

# ---- Serve stage ----
FROM nginx:alpine AS serve
COPY --from=build /app/dist/client/browser /usr/share/nginx/html
EXPOSE 80
