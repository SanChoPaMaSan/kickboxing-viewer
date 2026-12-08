# syntax=docker/dockerfile:1
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json vite.config.ts index.html ./
COPY src ./src
COPY tests ./tests
COPY server ./server
RUN npm test && npm run build
ARG RELEASE=local
RUN RELEASE="$RELEASE" node -e "require('fs').writeFileSync('dist/release.json', JSON.stringify({release:process.env.RELEASE}))"

FROM node:24-alpine AS runtime
WORKDIR /app
COPY server ./server
COPY src/command.mjs ./src/command.mjs
ENV PORT=80 STATIC_DIR=/usr/share/nginx/html
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["node","server/start.mjs"]
HEALTHCHECK --interval=5s --timeout=3s --start-period=5s --retries=6 CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
