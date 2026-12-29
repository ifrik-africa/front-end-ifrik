# syntax=docker/dockerfile:1
# Image du front IFRIK : construction Vite, puis fichiers statiques servis par nginx (ADR 0001).

FROM node:26-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
ARG VITE_DEMO_MODE=true
ARG VITE_API_URL=
# vide : adresse de Keycloak donnée au démarrage (IFRIK_KEYCLOAK_PUBLIC_URL) ou déduite de la page
ARG VITE_OIDC_AUTHORITY=
ARG VITE_OIDC_CLIENT_ID=ifrik-web
RUN npm run build

FROM nginx:stable-alpine
# Le modèle est complété au démarrage avec IFRIK_BACKEND_URL et IFRIK_KEYCLOAK_PUBLIC_URL
COPY <<'EOF' /etc/nginx/templates/default.conf.template
# Adresse vue par le navigateur : celle transmise par un proxy HTTPS placé devant, sinon celle de la requête
map $http_x_forwarded_proto $forwarded_proto {
    default $http_x_forwarded_proto;
    ''      $scheme;
}
map $http_x_forwarded_host $forwarded_host {
    default $http_x_forwarded_host;
    ''      $http_host;
}

server {
    listen 80;
    root /usr/share/nginx/html;

    # Réglages lus par la page : la même image sert quelle que soit l'adresse de Keycloak
    location = /config.js {
        default_type application/javascript;
        add_header Cache-Control "no-store";
        return 200 "window.IFRIK_CONFIG = { keycloakUrl: '${IFRIK_KEYCLOAK_PUBLIC_URL}' }\n";
    }

    # Appels de l'API relayés vers le backend (même domaine, pas de CORS)
    location /api/ {
        proxy_pass ${IFRIK_BACKEND_URL};
        # l'API retrouve l'adresse du front (forward-headers) : les envois restent du même site
        proxy_set_header Host $proxy_host;
        proxy_set_header X-Forwarded-Host $forwarded_host;
        proxy_set_header X-Forwarded-Proto $forwarded_proto;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        # API sur un autre serveur en HTTPS : nom présenté pour son certificat
        proxy_ssl_server_name on;
        client_max_body_size 6m;
    }

    # Fichiers construits avec empreinte : cache long
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Routes de l'application : tout revient sur index.html, revérifié à chaque visite pour servir la dernière version
    location / {
        try_files $uri /index.html;
        add_header Cache-Control "no-cache";
    }
}
EOF
COPY --from=build /src/dist /usr/share/nginx/html
ENV IFRIK_BACKEND_URL=http://api:8080
# Adresse publique de Keycloak, la même que IFRIK_KEYCLOAK_PUBLIC_URL du backend (vide : machine de la page, port 8081)
ENV IFRIK_KEYCLOAK_PUBLIC_URL=
EXPOSE 80
