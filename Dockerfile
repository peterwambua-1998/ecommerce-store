FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm config set fetch-timeout 300000 \
 && npm config set fetch-retry-mintimeout 20000 \
 && npm config set fetch-retry-maxtimeout 120000 \
 && npm config set fetch-retries 5 \
 && npm ci --legacy-peer-deps

COPY . .

# Accept the API URL at build time so each ISP admin points to its own backend
ARG VITE_APP_SERVER_URL=https://api.broadlinknet.xyz
ENV VITE_APP_SERVER_URL=$VITE_APP_SERVER_URL
ARG VITE_ORCHESTRATOR_URL=https://admin-api.broadlinknet.xyz
ENV VITE_ORCHESTRATOR_URL=$VITE_ORCHESTRATOR_URL

RUN npm run build

FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=builder /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]