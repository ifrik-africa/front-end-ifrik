# syntax=docker/dockerfile:1
# Image du front IFRIK : construction Vite, puis fichiers statiques servis par nginx (ADR 0001).

FROM node:26-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
ARG VITE_DEMO_MODE=true
ARG VITE_API_URL=
ARG VITE_OIDC_AUTHORITY=http://localhost:8081/realms/ifrik
ARG VITE_OIDC_CLIENT_ID=ifrik-web
RUN npm run build

FROM nginx:stable-alpine
# Le modèle est complété au démarrage avec IFRIK_BACKEND_URL
COPY <<'EOF' /etc/nginx/templates/default.conf.template
server {
    listen 80;
    root /usr/share/nginx/html;

    # Appels de l'API relayés vers le backend (même domaine, pas de CORS)
    location /api/ {
        proxy_pass ${IFRIK_BACKEND_URL};
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 6m;
    }

    # Fichiers construits avec empreinte : cache long
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Routes de l'application : tout revient sur index.html
    location / {
        try_files $uri /index.html;
    }
}
EOF
COPY --from=build /src/dist /usr/share/nginx/html
ENV IFRIK_BACKEND_URL=http://api:8080
EXPOSE 80
