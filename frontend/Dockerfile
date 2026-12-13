# ---------- Stage 1: build the Angular app ----------
FROM node:22-alpine AS build
WORKDIR /app
# The lock file was generated with npm 11, so use the same version
RUN npm install -g npm@11.13.0
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---------- Stage 2: serve it with Nginx ----------
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html
EXPOSE 80
